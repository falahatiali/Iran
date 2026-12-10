import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createStorageStore, PROGRESS_KEYS } from './store'
import { EMPTY_JOURNEYS, EMPTY_READING, journeyProgress, recordVisit, resumeHref, toggleMark } from './reading'

const fake = () => { const m = new Map<string, string>(); return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) } }

test('the store namespaces its keys and survives corrupt or blocked storage', () => {
  const s = fake()
  const store = createStorageStore(s)
  store.set('reading', { v: 1 })
  assert.deepEqual([...s.m.keys()], ['iiraan-progress:reading'])
  s.m.set('iiraan-progress:chistan', '{not json')
  assert.deepEqual(store.get('chistan', { fallback: true }), { fallback: true })

  const blocked = createStorageStore({ getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('quota') } })
  blocked.set('journeys', { v: 1, marked: { a: ['/x'] } })
  assert.deepEqual(blocked.get('journeys', null), { v: 1, marked: { a: ['/x'] } }, 'falls back to memory for the session')

  const ssr = createStorageStore(null)
  ssr.set('reading', 1)
  assert.equal(ssr.get('reading', 0), 1)
})

test('subscribers hear every write until they unsubscribe', () => {
  const store = createStorageStore(fake())
  const heard: string[] = []
  const off = store.subscribe((k) => heard.push(k))
  store.set('chistan', 1); store.set('journeys', 2)
  off(); store.set('reading', 3)
  assert.deepEqual(heard, ['chistan', 'journeys'])
})

test('the key list is what an account sync would upload', () => {
  assert.deepEqual([...PROGRESS_KEYS], ['chistan', 'reading', 'journeys', 'passport'])
})

test('recent visits are capped, newest first, one per page', () => {
  let r = EMPTY_READING
  for (let i = 0; i < 20; i++) r = recordVisit(r, { path: `/king/k${i}`, title: `${i}`, kind: 'k', at: i, pct: 0.1 })
  r = recordVisit(r, { path: '/king/k5', title: '5', kind: 'k', at: 99, pct: 0.2 })
  assert.equal(r.recent.length, 12)
  assert.equal(r.recent[0].path, '/king/k5')
  assert.equal(r.recent.filter((e) => e.path === '/king/k5').length, 1)
  assert.equal(Object.keys(r.seen).length, 20, 'how far each page was read is kept for the journeys')
  assert.equal(recordVisit(r, { path: '/x', title: '', kind: 'k', at: 1, pct: 7 }).recent[0].pct, 1, 'pct is clamped')
})

test('marking twice undoes the mark; resume links carry the bayt anchor', () => {
  const once = toggleMark(EMPTY_JOURNEYS, 'j', '/a')
  assert.deepEqual(once.marked.j, ['/a'])
  assert.deepEqual(toggleMark(once, 'j', '/a').marked.j, [])
  const p = journeyProgress('j', ['/a', '/b'], EMPTY_READING, once)
  assert.deepEqual(p, { done: 1, total: 2, next: '/b', started: true })
  assert.equal(resumeHref({ path: '/library/hafez/ghazal/3', title: '', kind: '', at: 0, pct: 0.5, anchor: 'b-4' }), '/library/hafez/ghazal/3#b-4')
  assert.equal(resumeHref({ path: '/king/x', title: '', kind: '', at: 0, pct: 0.5 }), '/king/x')
})
