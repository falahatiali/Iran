import assert from 'node:assert/strict'
import { test } from 'node:test'
import { entriesFromState, mergeIntoState, readingKey } from './shelf'
import { EMPTY_READING, recordVisit } from './reading'

test('readingKey: content pages get a stable key and kind; panels and home do not', () => {
  assert.deepEqual(readingKey('/king/cyrus-ii'), { key: 'king/cyrus-ii', kind: 'king' })
  assert.deepEqual(readingKey('/library/hafez/ghazal/1/'), { key: 'library/hafez/ghazal/1', kind: 'library' })
  assert.deepEqual(readingKey('/battle/carrhae'), { key: 'battle/carrhae', kind: 'event' })
  for (const p of ['/', '/me', '/account/login', '/u/arash', '/admin/comments', '/en/king/x', '/kings']) assert.equal(readingKey(p), null, p)
})

test('the browser state becomes the account list, with titles kept for pages that left «recent»', () => {
  let s = recordVisit(EMPTY_READING, { path: '/king/cyrus-ii', title: 'کوروش بزرگ', kind: 'پروندهٔ فرمانروا', at: 10, pct: 0.95 })
  for (let i = 0; i < 12; i++) s = recordVisit(s, { path: `/library/hafez/ghazal/${i + 1}`, title: `غزل ${i + 1}`, kind: 'دیوان حافظ', at: 20 + i, pct: 0.3 })
  assert.equal(s.recent.some((r) => r.path === '/king/cyrus-ii'), false)
  const cyrus = entriesFromState(s).find((e) => e.key === 'king/cyrus-ii')!
  assert.deepEqual(cyrus, { key: 'king/cyrus-ii', kind: 'king', path: '/king/cyrus-ii', title: 'کوروش بزرگ', percent: 95, updatedAt: 10, completedAt: 10 })
})

test('merging the account list keeps the furthest point and brings pages read elsewhere into «recent»', () => {
  const local = recordVisit(EMPTY_READING, { path: '/king/cyrus-ii', title: 'کوروش بزرگ', kind: 'پروندهٔ فرمانروا', at: 50, pct: 0.4 })
  const merged = mergeIntoState(local, [
    { key: 'king/cyrus-ii', kind: 'king', path: '/king/cyrus-ii', title: 'کوروش بزرگ', percent: 80, updatedAt: 40, completedAt: null },
    { key: 'king/darius-i', kind: 'king', path: '/king/darius-i', title: 'داریوش بزرگ', percent: 20, updatedAt: 60, completedAt: null },
  ])
  assert.equal(merged.seen['/king/cyrus-ii'].pct, 0.8)
  assert.equal(merged.seen['/king/cyrus-ii'].at, 50)
  assert.deepEqual(merged.recent.map((r) => r.path), ['/king/darius-i', '/king/cyrus-ii'])
  assert.equal(merged.recent[1].pct, 0.8)
})
