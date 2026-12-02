import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { applyClarityConsent, clarityEnabled } from './clarity'
import { applyConsent } from './consent'

test('Clarity loads only in production with a valid project ID', () => {
  assert.equal(clarityEnabled(true, 'zn09shucfm'), true)
  assert.equal(clarityEnabled(false, 'zn09shucfm'), false)
  assert.equal(clarityEnabled(true, ''), false)
  assert.equal(clarityEnabled(true, 'x"><script>'), false)
  assert.equal(clarityEnabled(true, 'zn09-shu'), false)
})

test('applyClarityConsent grants only analytics_Storage and loads the tag when accepted', () => {
  const calls: unknown[][] = []
  let loaded = 0
  const w = {
    clarity: (...a: unknown[]) => calls.push(a),
    __iiraanLoadClarity: () => { loaded += 1 },
  }
  applyClarityConsent('granted', w)
  assert.deepEqual(calls, [['consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }]])
  assert.equal(loaded, 1)
  applyClarityConsent('denied', w)
  assert.deepEqual(calls[1], ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' }])
  assert.deepEqual(calls[2], ['consent', false])
  assert.equal(loaded, 1)
})

test('applyConsent updates gtag and Clarity together and never grants ad storage', () => {
  const gtag: unknown[][] = []
  const clarity: unknown[][] = []
  let loaded = 0
  const prev = (globalThis as { window?: unknown }).window
  ;(globalThis as { window: unknown }).window = {
    gtag: (...a: unknown[]) => gtag.push(a),
    clarity: (...a: unknown[]) => clarity.push(a),
    __iiraanLoadClarity: () => { loaded += 1 },
  }
  try {
    applyConsent('granted')
    assert.deepEqual(gtag.at(-1), ['consent', 'update', { analytics_storage: 'granted' }])
    assert.deepEqual(clarity[0], ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }])
    assert.equal(loaded, 1)
    applyConsent('denied')
    assert.deepEqual(gtag.at(-1), ['consent', 'update', { analytics_storage: 'denied' }])
    assert.deepEqual(clarity[1], ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' }])
    assert.deepEqual(clarity[2], ['consent', false])
    for (const c of clarity) {
      if (c[0] === 'consentv2') assert.equal((c[1] as { ad_Storage: string }).ad_Storage, 'denied')
    }
  } finally {
    if (prev === undefined) delete (globalThis as { window?: unknown }).window
    else (globalThis as { window: unknown }).window = prev
  }
})

type ScriptEl = { async: number | boolean; src: string }

function runInit(opts: {
  id?: string | null
  stored?: string | null
  dnt?: string
  gpc?: boolean
  readyState?: string
}) {
  const inserted: ScriptEl[] = []
  const listeners: Array<() => void> = []
  const clarityCalls: unknown[][] = []
  const idle: Array<() => void> = []
  const timeouts: Array<() => void> = []
  const current = { getAttribute: (n: string) => (n === 'data-clarity-id' ? (opts.id ?? 'zn09shucfm') : null) }
  const doc = {
    currentScript: opts.id === null ? null : current,
    readyState: opts.readyState ?? 'loading',
    head: { appendChild: (el: ScriptEl) => inserted.push(el) },
    documentElement: { appendChild: (el: ScriptEl) => inserted.push(el) },
    getElementsByTagName: () => [{ parentNode: { insertBefore: (el: ScriptEl) => inserted.push(el) } }],
    createElement: () => ({ async: false, src: '' }) as ScriptEl,
  }
  const ctx: {
    window: Record<string, unknown>
    document: typeof doc
    localStorage: { getItem: (k: string) => string | null }
    setTimeout: (fn: () => void) => number
    requestIdleCallback?: (fn: () => void) => number
  } = {
    window: {
      navigator: { doNotTrack: opts.dnt, globalPrivacyControl: opts.gpc === true },
      addEventListener: (type: string, fn: () => void) => { if (type === 'load') listeners.push(fn) },
    },
    document: doc,
    localStorage: { getItem: (k: string) => (k === 'iiraan-consent' ? (opts.stored ?? null) : null) },
    setTimeout: (fn: () => void) => { timeouts.push(fn); return 1 },
  }
  ctx.window.window = ctx.window
  ctx.window.document = doc
  ctx.window.localStorage = ctx.localStorage
  ctx.window.requestIdleCallback = (fn: () => void) => { idle.push(fn); return 1 }
  ctx.window.setTimeout = ctx.setTimeout
  // The real tag queues through window.clarity; capture those calls after the stub is installed by evaluating a getter later.
  const src = readFileSync(resolve(import.meta.dirname, '../../public/clarity-init.js'), 'utf8')
  runInNewContext(src, ctx)
  const wrap = ctx.window.clarity as ((...a: unknown[]) => void) | undefined
  if (wrap) {
    ctx.window.clarity = (...a: unknown[]) => { clarityCalls.push(a); wrap(...a) }
  }
  return {
    inserted,
    clarityCalls,
    load: ctx.window.__iiraanLoadClarity as (() => void) | undefined,
    fireLoad: () => { for (const fn of listeners) fn() },
    flushIdle: () => { for (const fn of idle) fn() },
    flushTimeouts: () => { for (const fn of timeouts) fn() },
    hasStub: typeof wrap === 'function',
  }
}

test('clarity-init.js does not fetch the tag before consent is granted', () => {
  const none = runInit({ readyState: 'loading' })
  assert.equal(none.hasStub, true)
  assert.equal(none.inserted.length, 0)
  assert.equal(typeof none.load, 'function')
  none.fireLoad()
  none.flushIdle()
  none.flushTimeouts()
  assert.equal(none.inserted.length, 0)

  const denied = runInit({ stored: JSON.stringify({ choice: 'denied', date: '2026-01-01T00:00:00Z' }), readyState: 'complete' })
  denied.flushIdle()
  denied.flushTimeouts()
  assert.equal(denied.inserted.length, 0)
})

test('clarity-init.js loads the tag after grant, with ad storage denied', () => {
  const boot = runInit({ readyState: 'loading' })
  boot.load?.()
  assert.equal(boot.inserted.length, 1)
  assert.equal(boot.inserted[0].src, 'https://www.clarity.ms/tag/zn09shucfm')
  assert.equal(JSON.stringify(boot.clarityCalls[0]), JSON.stringify(['consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }]))
  boot.load?.()
  assert.equal(boot.inserted.length, 1, 'the tag is loaded only once')

  const stored = runInit({
    stored: JSON.stringify({ choice: 'granted', date: '2026-01-01T00:00:00Z' }),
    readyState: 'complete',
  })
  assert.equal(stored.inserted.length, 0, 'waits until idle, like ga-init')
  stored.flushIdle()
  assert.equal(stored.inserted[0].src, 'https://www.clarity.ms/tag/zn09shucfm')
  assert.equal(JSON.stringify(stored.clarityCalls[0]), JSON.stringify(['consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }]))
})

test('clarity-init.js stays off for DNT, GPC or a missing/invalid id', () => {
  for (const opts of [
    { dnt: '1' },
    { gpc: true },
    { id: null },
    { id: '' },
    { id: 'no spaces' },
  ] as const) {
    const r = runInit(opts)
    assert.equal(r.inserted.length, 0)
    assert.equal(r.load, undefined)
  }
})
