import assert from 'node:assert/strict'
import test from 'node:test'
import { MotionGlobalConfig } from 'motion'
import { installReducedMotion } from './reducedMotion'

function fakeWindow(matches: boolean) {
  const listeners = new Set<() => void>()
  const mq = { matches, addEventListener: (_: string, f: () => void) => listeners.add(f), removeEventListener: (_: string, f: () => void) => listeners.delete(f) }
  return { win: { matchMedia: () => mq } as unknown as Pick<Window, 'matchMedia'>, flip(v: boolean) { mq.matches = v; listeners.forEach((f) => f()) }, listeners }
}

test('motion skips animations exactly while the reader asks for reduced motion', () => {
  const w = fakeWindow(true)
  const off = installReducedMotion(w.win)
  assert.equal(MotionGlobalConfig.skipAnimations, true)
  w.flip(false)
  assert.equal(MotionGlobalConfig.skipAnimations, false)
  off()
  assert.equal(w.listeners.size, 0)
})

test('without a window (the server) it does nothing', () => {
  assert.doesNotThrow(() => installReducedMotion(undefined)())
})
