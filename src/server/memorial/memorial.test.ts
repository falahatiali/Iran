import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createMemorial, LIMITS, MemorialError } from './service'
import { memoryRepo } from './memory'
import { openMemorialRepo, sqliteRepo } from './sqlite'
import { PG_URL, pgTestEnv } from '../accounts/testkit'
import type { MemorialRepo } from './types'

const PEOPLE = new Set(['a1-1', 'a1-2', 'x5'])
function setup(repo: MemorialRepo = memoryRepo()) {
  let t = Date.UTC(2026, 11, 4, 12)
  const m = createMemorial({ repo, now: () => t, secret: 'test-secret', isPerson: (id) => PEOPLE.has(id) })
  return { m, repo, advance: (ms: number) => { t += ms } }
}
const code = async (p: Promise<unknown>) => { try { await p; return 'ok' } catch (e) { return e instanceof MemorialError ? e.code : String(e) } }
const goodSuggestion = { kind: 'narrative', page: '/event/dey-1404', body: 'روایتی مستند از آن شب در خیابان‌های شهر، با منبع.', elapsedMs: 10_000 }

test('a candle counts once per person per visitor per day', async () => {
  const { m, advance } = setup()
  assert.deepEqual(await m.light('a1-1', '1.2.3.4'), { count: 1, added: true })
  assert.deepEqual(await m.light('a1-1', '1.2.3.4'), { count: 1, added: false })
  assert.deepEqual(await m.light('a1-1', '5.6.7.8'), { count: 2, added: true })
  advance(24 * 3600_000)
  assert.deepEqual(await m.light('a1-1', '1.2.3.4'), { count: 3, added: true }, 'a new day rotates the visitor hash')
  assert.deepEqual((await m.counts(['a1-1', 'a1-2', 'nobody'])).counts, { 'a1-1': 3, 'a1-2': 0 })
})

test('candles only for people on the list, and rate limited per visitor', async () => {
  const { m } = setup()
  assert.equal(await code(m.light('not-a-person', '1.1.1.1')), 'unknown_person')
  for (let i = 0; i < LIMITS.candlesPerHour; i++) await m.light(i % 2 ? 'a1-1' : 'a1-2', '9.9.9.9')
  assert.equal(await code(m.light('x5', '9.9.9.9')), 'rate_limited')
  assert.equal(await code(m.light('x5', '8.8.8.8')), 'ok')
})

test('no personal data is stored: marks are keyed hashes, never the IP', async () => {
  const repo = memoryRepo()
  const seen: string[] = []
  const spy: MemorialRepo = { ...repo, candles: { ...repo.candles, light: (id, mark, at) => { seen.push(mark); return repo.candles.light(id, mark, at) } } }
  const { m } = setup(spy)
  await m.light('a1-1', '203.0.113.7')
  assert.ok(!seen[0].includes('203.0.113.7'))
  assert.match(seen[0], /^[A-Za-z0-9_-]{22}:a1-1$/)
})

test('suggestions are validated, stored as pending, and never published', async () => {
  const { m, repo } = setup()
  assert.equal(await code(m.suggest({ ...goodSuggestion, body: 'کوتاه' }, '1.1.1.1')), 'invalid')
  assert.equal(await code(m.suggest({ ...goodSuggestion, kind: 'source' }, '1.1.1.1')), 'invalid', 'a source needs a URL')
  assert.equal(await code(m.suggest({ ...goodSuggestion, sourceUrl: 'javascript:alert(1)' }, '1.1.1.1')), 'invalid')
  assert.equal(await code(m.suggest({ ...goodSuggestion, website: 'http://spam' }, '1.1.1.1')), 'spam')
  assert.equal(await code(m.suggest({ ...goodSuggestion, elapsedMs: 500 }, '1.1.1.1')), 'too_fast')
  assert.equal(await code(m.suggest({ ...goodSuggestion, personId: 'ghost' }, '1.1.1.1')), 'unknown_person')
  await m.suggest({ ...goodSuggestion, kind: 'source', personId: 'x5', sourceUrl: 'https://user:pw@example.org/report', page: '/event/dey-1404/tehran', body: `${goodSuggestion.body}\u202E\u0007` }, '1.1.1.1')
  const [row] = await repo.suggestions.list('pending')
  assert.equal(row.status, 'pending')
  assert.equal(row.sourceUrl, 'https://example.org/report', 'credentials stripped')
  assert.equal(row.body, goodSuggestion.body, 'control and bidi-override characters stripped')
  assert.equal(row.page, '/event/dey-1404/tehran')
  await m.suggest({ ...goodSuggestion, page: 'https://evil.example' }, '2.2.2.2')
  assert.equal((await repo.suggestions.list())[1].page, '/event/dey-1404')
})

test('suggestions are rate limited per visitor per hour', async () => {
  const { m, advance } = setup()
  for (let i = 0; i < LIMITS.suggestionsPerHour; i++) assert.equal(await code(m.suggest(goodSuggestion, '7.7.7.7')), 'ok')
  assert.equal(await code(m.suggest(goodSuggestion, '7.7.7.7')), 'rate_limited')
  advance(3600_000 + 1)
  assert.equal(await code(m.suggest(goodSuggestion, '7.7.7.7')), 'ok')
})

test('housekeeping drops visitor marks after two days', async () => {
  const { m, advance } = setup()
  await m.light('a1-1', '1.2.3.4')
  advance(LIMITS.keepMs + 1)
  await m.housekeeping()
  // counts survive; only the marks went
  assert.equal((await m.counts(['a1-1'])).counts['a1-1'], 1)
})

test('the SQLite repo behaves like the memory repo', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'memorial-'))
  try {
    const repo = await sqliteRepo(`file:${path.join(dir, 'engage.db')}`)
    assert.equal(await repo.candles.light('a1-1', 'm1', 1), true)
    assert.equal(await repo.candles.light('a1-1', 'm1', 2), false)
    assert.equal(await repo.candles.light('a1-1', 'm2', 3), true)
    assert.deepEqual(await repo.candles.counts(['a1-1', 'x5']), { 'a1-1': 2, x5: 0 })
    assert.equal(await repo.candles.total(), 2)
    const id = await repo.suggestions.create({ kind: 'source', personId: null, page: '/event/dey-1404', body: 'b', sourceUrl: 'https://x.org/', createdAt: 5 })
    assert.equal((await repo.suggestions.list('pending'))[0].id, id)
    assert.equal(await repo.suggestions.setStatus(id, 'reviewed', 6), true)
    assert.equal((await repo.suggestions.list('pending')).length, 0)
    await repo.rate.hit('b', 10)
    assert.equal(await repo.rate.count('b', 5), 1)
    await repo.prune(100)
    assert.equal(await repo.rate.count('b', 0), 0)
    assert.equal(await repo.candles.light('a1-1', 'm1', 200), true, 'pruned marks can light again')
    // reopening applies no migration twice
    const again = await sqliteRepo(`file:${path.join(dir, 'engage.db')}`)
    assert.equal(await again.candles.total(), 3)
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
})

test('the memorial keeps its candles in PostgreSQL too, in a schema of its own', { skip: !PG_URL }, async () => {
  const env = pgTestEnv()
  const repo = await openMemorialRepo(env)
  assert.equal(await repo.candles.light('a1-1', 'm1', 1), true)
  assert.equal(await repo.candles.light('a1-1', 'm1', 2), false)
  assert.equal(await repo.candles.light('a1-1', 'm2', 3), true)
  assert.deepEqual(await repo.candles.counts(['a1-1', 'x5']), { 'a1-1': 2, x5: 0 })
  const id = await repo.suggestions.create({ kind: 'source', personId: null, page: '/event/dey-1404', body: 'b', sourceUrl: null, createdAt: 5 })
  const next = await repo.suggestions.create({ kind: 'source', personId: 'a1-1', page: '/p', body: 'c', sourceUrl: null, createdAt: 6 })
  assert.equal(next, id + 1)
  assert.equal(await repo.suggestions.setStatus(id, 'reviewed', 7), true)
  assert.deepEqual((await repo.suggestions.list('pending')).map((x) => x.id), [next])
  await repo.rate.hit('b', 10)
  await repo.prune(100)
  assert.equal(await repo.rate.count('b', 0), 0)
  assert.equal(await (await openMemorialRepo(env)).candles.total(), 2, 'opening again applies no migration twice')
})
