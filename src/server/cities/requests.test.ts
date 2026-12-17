import assert from 'node:assert/strict'
import { test } from 'node:test'
import { memoryStorage } from '../comments/storage/memory'
import { cityRequests, cleanQuery } from './requests'

const make = () => {
  const db = memoryStorage()
  let t = Date.UTC(2026, 11, 10, 12)
  const log = cityRequests(db, { now: () => t, cityName: (s) => (s === 'yazd' ? 'یزد' : null) })
  return { db, log, tick: (ms: number) => { t += ms } }
}

test('views of known cities and unmatched searches are stored; unknown slugs and bots are not', async () => {
  const { db, log } = make()
  assert.equal(await log.recordCityRequest({ kind: 'view', slug: 'yazd' }, { ip: '1.1.1.1' }), true)
  assert.equal(await log.recordCityRequest({ kind: 'view', slug: 'borazjan' }, { ip: '1.1.1.1' }), true)
  assert.equal(await log.recordCityRequest({ kind: 'view', slug: 'atlantis' }, { ip: '1.1.1.1' }), false)
  assert.equal(await log.recordCityRequest({ kind: 'unmatched', query: '  شهرِ خیالی ۱۲  ' }, { ip: '1.1.1.1' }), true)
  assert.equal(await log.recordCityRequest({ kind: 'view', slug: 'yazd' }, { ip: '1.1.1.1', userAgent: 'Googlebot/2.1' }), false)
  const totals = await db.cityRequests.totals({})
  assert.deepEqual(totals, { views: 2, unmatched: 1 })
})

test('the per-visitor hourly cap limits one visitor without storing anything about them', async () => {
  const { db, log } = make()
  let stored = 0
  for (let i = 0; i < 70; i++) if (await log.recordCityRequest({ kind: 'view', slug: 'yazd' }, { ip: '2.2.2.2' })) stored++
  assert.equal(stored, 60)
  assert.equal((await db.cityRequests.totals({})).views, 60)
})

test('the admin report needs an admin', async () => {
  const { log } = make()
  await assert.rejects(log.cityReport(null), /unauthorized/)
  await assert.rejects(log.cityReport({ isAdmin: false } as never), /forbidden/)
  const r = await log.cityReport({ isAdmin: true, staff: { role: 'admin', permissions: ['analytics.view'], source: 'env' } } as never)
  assert.deepEqual(r.totals, { views: 0, unmatched: 0 })
})

test('queries are normalized, stripped of markup and capped', () => {
  assert.equal(cleanQuery('يزد'), 'یزد')
  assert.equal(cleanQuery('<b>کرمان</b>'), 'bکرمانb')
  assert.equal(cleanQuery('x'), null)
  assert.ok((cleanQuery('ا'.repeat(500)) ?? '').length <= 60)
})
