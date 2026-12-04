import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createStorageStore } from './store'
import { EMPTY_JOURNEYS, EMPTY_READING, journeyProgress, readableKind, recordVisit, resumeHref, toggleMark } from './reading'

test('the storage store round-trips JSON and notifies subscribers', () => {
  const m = new Map<string, string>()
  const s = createStorageStore({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) })
  const heard: string[] = []
  s.subscribe((k) => heard.push(k))
  assert.deepEqual(s.get('reading', { a: 1 }), { a: 1 })
  s.set('reading', { b: 2 })
  assert.deepEqual(s.get('reading', null), { b: 2 })
  assert.deepEqual(heard, ['reading'])
  m.set('iiraan-progress:journeys', '{broken')
  assert.equal(s.get('journeys', 'fallback'), 'fallback')
  assert.deepEqual(createStorageStore(null).get('chistan', 0), 0)
})

test('only reading pages are recorded', () => {
  assert.equal(readableKind('/library/hafez/ghazal/12'), 'دیوان حافظ')
  assert.equal(readableKind('/shahnameh/sohrab'), 'شاهنامه')
  assert.equal(readableKind('/king/cyrus-ii/'), 'پروندهٔ فرمانروا')
  assert.equal(readableKind('/'), null)
  assert.equal(readableKind('/chistan'), null)
  assert.equal(readableKind('/library/hafez/ghazals'), null)
})

test('visits keep the newest position and the furthest point; journeys count read or marked steps', () => {
  let r = recordVisit(EMPTY_READING, { path: '/a', title: 'A', kind: 'k', at: 1, pct: 0.8 })
  r = recordVisit(r, { path: '/b', title: 'B', kind: 'k', at: 2, pct: 0.1, anchor: 'b-3' })
  r = recordVisit(r, { path: '/a', title: 'A', kind: 'k', at: 3, pct: 0.2 })
  assert.deepEqual(r.recent.map((e) => e.path), ['/a', '/b'])
  assert.equal(r.seen['/a'].pct, 0.8)
  assert.equal(resumeHref(r.recent[1]), '/b#b-3')
  const j = toggleMark(EMPTY_JOURNEYS, 'x', '/c')
  const p = journeyProgress('x', ['/a', '/b', '/c', '/d'], r, j)
  assert.deepEqual(p, { done: 2, total: 4, next: '/b', started: true })
  assert.deepEqual(toggleMark(j, 'x', '/c').marked.x, [])
})

test('only a public t.me link is accepted as the Telegram channel', async () => {
  const { telegramUrl } = await import('../follow')
  assert.equal(telegramUrl(''), null)
  assert.equal(telegramUrl('https://t.me/iiraan_com'), 'https://t.me/iiraan_com')
  assert.equal(telegramUrl('@iiraan_com'), 'https://t.me/iiraan_com')
  assert.equal(telegramUrl('http://t.me/x_y_z'), null)
  assert.equal(telegramUrl('https://evil.example/iiraan'), null)
  assert.equal(telegramUrl('javascript:alert(1)'), null)
})

test('the Telegram channel defaults to the site channel; the env overrides it and an empty value hides it', async () => {
  const { telegramChannel, DEFAULT_TELEGRAM_CHANNEL } = await import('../follow')
  assert.equal(DEFAULT_TELEGRAM_CHANNEL, 'https://t.me/iiraanhistory')
  assert.equal(telegramChannel(undefined), 'https://t.me/iiraanhistory')
  assert.equal(telegramChannel('https://t.me/other_channel'), 'https://t.me/other_channel')
  assert.equal(telegramChannel(''), null)
  assert.equal(telegramChannel('https://evil.example/x'), null)
})
