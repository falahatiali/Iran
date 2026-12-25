/* Unit tests for unified, PostgreSQL-portable game statistics, rich match/session telemetry,
 * deduplication across arena_games/game_plays/ganj_players/game_days, geo/device extraction,
 * time-window aggregations, public cache invalidation, RBAC gating, and idempotent c0033_game_plays migration. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { createClient } from '@libsql/client'
import { GAME_SLUGS } from '../../lib/games/catalog'
import { needPermission } from '../accounts/staff'
import type { SessionUser } from '../comments/service'
import { openStore } from '../comments/storage/sqlite/client'
import { openTestStore } from '../accounts/testkit'
import { MIGRATIONS } from '../comments/storage/sqlite/schema'
import { createGameStatsService, extractClientContext, resolvePlayerKey } from './stats'

const DAY = 86_400_000
const NOW = Date.UTC(2026, 11, 18, 12, 0, 0) // 2026-12-18 15:30 Tehran

async function tempDb() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-gamestats-'))
  const url = `file:${path.join(dir, 'comments.db')}`
  const db = await openTestStore(url)
  return {
    db,
    url,
    cleanup() {
      db.close()
      fs.rmSync(dir, { recursive: true, force: true })
    },
  }
}

test('game stats: deduplicates repeated plays by the same anonymous player publicly while recording rich telemetry for admin', async () => {
  const { db, cleanup } = await tempDb()
  try {
    let clock = NOW
    const svc = createGameStatsService(db, { now: () => clock })

    // Same guest plays Order 5 times, completing 3 of them with duration, moves, country & device
    for (let i = 1; i <= 5; i++) {
      clock = NOW - (5 - i) * 60_000
      const key = `order_play_${i}_abcd`
      await svc.recordPlay({
        playKey: key,
        gameId: 'order',
        mode: 'daily',
        userId: null,
        playerToken: 'guest-token-alpha-1234',
        client: { countryCode: 'IR', city: 'Tehran', deviceKind: 'mobile' },
      })
      if (i <= 3) {
        await svc.finishPlay({
          playKey: key,
          gameId: 'order',
          mode: 'daily',
          outcome: i === 1 ? 'win' : 'completed',
          score: i + 2,
          movesCount: 5,
          durationMs: i * 30_000, // 30s, 60s, 90s -> avg 60s
          userId: null,
          playerToken: 'guest-token-alpha-1234',
          client: { countryCode: 'IR', city: 'Tehran', deviceKind: 'mobile' },
        })
      }
    }

    // Second distinct guest from Germany on desktop (strictly later timestamp)
    clock = NOW + 1000
    await svc.recordPlay({
      playKey: 'order_play_6_wxyz',
      gameId: 'order',
      mode: 'daily',
      userId: null,
      playerToken: 'guest-token-beta-5678',
      client: { countryCode: 'DE', city: 'Dresden', deviceKind: 'desktop' },
    })

    // Duplicate playKey is idempotent
    const dup = await svc.recordPlay({ playKey: 'order_play_6_wxyz', gameId: 'order', mode: 'daily', userId: null, playerToken: 'guest-token-beta-5678' })
    assert.equal(dup.recorded, false)

    const pub = await svc.publicCounts()
    assert.deepEqual(Object.keys(pub).sort(), [...GAME_SLUGS].sort())
    assert.equal(pub.order, 2, 'only 2 unique players publicly despite 6 rounds')
    assert.equal(pub.mapgame, 0)

    const report = await svc.adminReport('7d')
    const orderRow = report.games.find((g) => g.id === 'order')!
    assert.equal(orderRow.uniquePlayers, 2)
    assert.equal(orderRow.totalPlays, 6)
    assert.equal(orderRow.completedPlays, 3)
    assert.equal(orderRow.completionRate, 50)
    assert.equal(orderRow.avgPlaysPerPlayer, 3)
    assert.equal(orderRow.avgDurationMs, 60_000)

    assert.equal(report.countries.length, 2)
    assert.deepEqual(report.countries[0], { code: 'IR', plays: 5, uniquePlayers: 1 })
    assert.deepEqual(report.countries[1], { code: 'DE', plays: 1, uniquePlayers: 1 })
    assert.equal(report.devices.mobile, 5)
    assert.equal(report.devices.desktop, 1)
    assert.equal(report.recent.length, 6)
    assert.equal(report.recent[0].countryCode, 'DE')
    assert.equal(report.recent[0].city, 'Dresden')
  } finally {
    cleanup()
  }
})

test('game stats: syncArenaMatch and merges across arena_games (morris->dooz), game_plays, ganj_players and game_days with zero double-counting', async () => {
  const { db, cleanup } = await tempDb()
  try {
    const svc = createGameStatsService(db, { now: () => NOW })

    // Create 3 users with display names
    await db.run(
      "INSERT INTO users (id, email, display_name, created_at) VALUES (1, 'a@test.local', 'سارا', ?), (2, 'b@test.local', 'آرش', ?), (3, 'c@test.local', 'نگار', ?)",
      [NOW, NOW, NOW],
    )

    // User 1 plays Dooz both solo (game_plays) AND online vs User 2 (arena_games as 'morris', synced into game_plays)
    await svc.recordPlay({ playKey: 'dooz_solo_u1_0001', gameId: 'dooz', mode: 'bot', level: 2, userId: 1, client: { countryCode: 'IR', deviceKind: 'mobile' } })
    await svc.finishPlay({ playKey: 'dooz_solo_u1_0001', gameId: 'dooz', mode: 'bot', level: 2, outcome: 'win', movesCount: 28, durationMs: 140_000, userId: 1 })

    await db.run(
      `INSERT INTO arena_games (code, game, mode, level, status, seat0, seat1, seen0, seen1, state, version, created_at, updated_at, ended_at, end_reason, winner)
       VALUES ('mor1', 'morris', 'friend', 0, 'over', 1, 2, ?, ?, '{"turns":[14,13]}', 2, ?, ?, ?, 'win', 0)`,
      [NOW, NOW, NOW - 180_000, NOW, NOW],
    )
    // Sync mor1 into game_plays — must enrich telemetry without double-counting!
    const synced = await svc.syncArenaMatch('mor1', { countryCode: 'DE', city: 'Berlin', deviceKind: 'desktop' })
    assert.equal(synced.synced, true)

    // Live waiting Nard table for User 2 and playing Moshaereh table for User 1 vs Bot level 3 (unlinked historical rows)
    await db.run(
      `INSERT INTO arena_games (code, game, mode, level, status, seat0, seat1, seen0, seen1, state, version, created_at, updated_at)
       VALUES ('nrd1', 'nard', 'random', 0, 'waiting', 2, NULL, ?, 0, '{}', 1, ?, ?)`,
      [NOW, NOW - 1000, NOW - 1000],
    )
    await db.run(
      `INSERT INTO arena_games (code, game, mode, level, status, seat0, seat1, seen0, seen1, state, version, created_at, updated_at)
       VALUES ('msh1', 'moshaereh', 'bot', 3, 'playing', 1, NULL, ?, 0, '{}', 1, ?, ?)`,
      [NOW, NOW - 2000, NOW - 2000],
    )
    await db.run(
      `INSERT INTO arena_games (code, game, mode, level, status, seat0, seat1, seen0, seen1, state, version, created_at, updated_at, ended_at, end_reason)
       VALUES ('msh2', 'moshaereh', 'friend', 0, 'over', 1, 3, ?, ?, '{"turns":[6,5]}', 2, ?, ?, ?, 'timeout')`,
      [NOW, NOW, NOW - DAY, NOW - DAY + 90_000, NOW - DAY + 90_000],
    )

    // Historical ganj_players: User 1 also has a game_plays row (must NOT double count), User 3 only in ganj_players
    await db.run('INSERT INTO ganj_players (user_id, started_at, last_at, stage, finished_at) VALUES (1, ?, ?, 5, NULL), (3, ?, ?, 49, ?)', [NOW - 2 * DAY, NOW - DAY, NOW - 3 * DAY, NOW - DAY, NOW - DAY])
    await svc.recordPlay({ playKey: 'ganj_u1_play_0001', gameId: 'ganjnameh', mode: 'solo', userId: 1 })

    // Historical game_days for chistan: User 1 played today AND also logged game_plays today (no double count); User 2 only in game_days
    const todayKey = '2026-12-18'
    await db.run("INSERT INTO game_days (user_id, game, day, progress, done, data, updated_at) VALUES (1, 'chistan', ?, 2, 1, '{}', ?), (2, 'chistan', ?, 4, 1, '{}', ?)", [todayKey, NOW, todayKey, NOW])
    await svc.finishPlay({ playKey: 'chis_u1_today_01', gameId: 'chistan', mode: 'daily', outcome: 'win', score: 2, movesCount: 2, userId: 1 })

    // Public unique player counts
    const pub = await svc.publicCounts()
    assert.equal(pub.dooz, 2, 'User 1 (solo + arena) + User 2 (arena) = 2 unique players')
    assert.equal(pub.nard, 1)
    assert.equal(pub.moshaereh, 2, 'User 1 + User 3 across 2 tables')
    assert.equal(pub.ganjnameh, 2, 'User 1 + User 3')
    assert.equal(pub.chistan, 2, 'User 1 + User 2')

    // Admin report verification
    const report = await svc.adminReport('7d')
    const dooz = report.games.find((g) => g.id === 'dooz')!
    assert.equal(dooz.uniquePlayers, 2)
    assert.equal(dooz.totalPlays, 2, '1 solo play + 1 synced arena table (zero double-counting)')
    assert.equal(dooz.completedPlays, 2)
    assert.equal(dooz.completionRate, 100)
    assert.equal(dooz.avgDurationMs, 160_000, 'avg of 140s and 180s = 160s')

    // Recent match feed includes synced arena match with player vs opponent names, moves & geo
    const morRecent = report.recent.find((r) => r.id === 'arena:mor1')!
    assert.equal(morRecent.playerLabel, 'سارا')
    assert.equal(morRecent.opponentLabel, 'آرش')
    assert.equal(morRecent.movesCount, 27)
    assert.equal(morRecent.durationMs, 180_000)
    assert.equal(morRecent.countryCode, 'DE')
    assert.equal(morRecent.city, 'Berlin')
    assert.equal(morRecent.deviceKind, 'desktop')

    const ganj = report.games.find((g) => g.id === 'ganjnameh')!
    assert.equal(ganj.uniquePlayers, 2)
    assert.equal(ganj.totalPlays, 2)
    assert.equal(ganj.completedPlays, 1)

    const chistan = report.games.find((g) => g.id === 'chistan')!
    assert.equal(chistan.uniquePlayers, 2)
    assert.equal(chistan.totalPlays, 2)

    // Arena deep-dive
    assert.equal(report.arena.liveTables.total, 2)
    assert.equal(report.arena.liveTables.waiting, 1)
    assert.equal(report.arena.liveTables.playing, 1)
    assert.equal(report.arena.modes.friend, 2)
    assert.equal(report.arena.modes.random, 1)
    assert.equal(report.arena.modes.bot, 1)
    assert.equal(report.arena.endReasons.normal, 1)
    assert.equal(report.arena.endReasons.timeout, 1)
    assert.equal(report.arena.botLevels.level2, 1, 'solo Dooz bot level 2')
    assert.equal(report.arena.botLevels.level3, 1, 'arena Moshaereh bot level 3')
  } finally {
    cleanup()
  }
})

test('game stats: time-window filtering (7d / 30d / all) and 7-day growth rate', async () => {
  const { db, cleanup } = await tempDb()
  try {
    let clock = NOW - 10 * DAY
    const svc = createGameStatsService(db, { now: () => clock })
    await svc.finishPlay({ playKey: 'prev7_play_00001', gameId: 'quiz', mode: 'quiz', outcome: 'win', userId: null, playerToken: 'player-prev7-aaaa' })
    await svc.finishPlay({ playKey: 'prev7_play_00002', gameId: 'quiz', mode: 'quiz', outcome: 'loss', userId: null, playerToken: 'player-prev7-bbbb' })

    clock = NOW - 45 * DAY
    await svc.finishPlay({ playKey: 'old45_play_00001', gameId: 'mapgame', mode: 'solo', outcome: 'completed', userId: null, playerToken: 'player-old45-cccc' })

    clock = NOW
    for (let i = 1; i <= 4; i++) {
      await svc.finishPlay({ playKey: `now7_play_00000${i}`, gameId: 'mapgame', mode: 'solo', outcome: 'completed', userId: null, playerToken: `player-now7-000${i}` })
    }

    const r7 = await svc.adminReport('7d')
    assert.equal(r7.daily.days.length, 7)
    assert.equal(r7.kpis.totalPlays, 4)
    assert.equal(r7.kpis.prevTotalPlays, 2)
    assert.equal(r7.kpis.growth7dPct, 100)

    const r30 = await svc.adminReport('30d')
    assert.equal(r30.daily.days.length, 30)
    assert.equal(r30.kpis.totalPlays, 6)

    const rAll = await svc.adminReport('all')
    assert.equal(rAll.kpis.totalPlays, 7)
    assert.equal(rAll.kpis.prevTotalPlays, null)
  } finally {
    cleanup()
  }
})

test('game stats: client context extraction, RBAC analytics.view gating and player key hashing', () => {
  const ctx1 = extractClientContext((h) => ({
    'cf-ipcountry': 'ir',
    'cf-region': 'Tehran',
    'cf-ipcity': 'Tehran%20Province',
    'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',
  }[h]))
  assert.deepEqual(ctx1, { countryCode: 'IR', region: 'Tehran', city: 'Tehran Province', deviceKind: 'mobile' })

  const ctx2 = extractClientContext((h) => ({
    'x-vercel-ip-country': 'XX',
    'user-agent': 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)',
  }[h]))
  assert.deepEqual(ctx2, { countryCode: null, region: null, city: null, deviceKind: 'tablet' })

  assert.throws(() => needPermission(null, 'analytics.view'), { code: 'unauthorized' })
  const moderator = { id: 2, staff: { role: 'moderator', permissions: ['moderation.manage'], source: 'db' } } as unknown as SessionUser
  assert.throws(() => needPermission(moderator, 'analytics.view'), { code: 'forbidden' })
  const admin = { id: 1, staff: { role: 'admin', permissions: ['analytics.view'], source: 'db' } } as unknown as SessionUser
  assert.equal(needPermission(admin, 'analytics.view').id, 1)

  assert.equal(resolvePlayerKey(42, 'ignored-token'), 'u:42')
  const g1 = resolvePlayerKey(null, 'browser-token-123456')
  const g2 = resolvePlayerKey(null, 'browser-token-123456')
  assert.ok(g1 && g1.startsWith('g:') && g1 === g2)
  assert.equal(resolvePlayerKey(null, 'short'), null)
})

test('game stats: c0033_game_plays upgrades an existing pre-c0033 SQLite database cleanly and enforces CHECK constraints', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-c0033-upgrade-'))
  const url = `file:${path.join(dir, 'comments.db')}`
  try {
    const raw = createClient({ url })
    await raw.execute('CREATE TABLE schema_migrations (version TEXT PRIMARY KEY, applied_at TEXT NOT NULL)')
    for (const m of MIGRATIONS.filter((x) => x.version < 'c0033')) {
      for (const sql of m.up.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean)) await raw.execute(sql)
      await raw.execute({ sql: "INSERT INTO schema_migrations VALUES (?, 'x')", args: [m.version] })
    }
    await raw.execute("INSERT INTO users (id, email, created_at) VALUES (1, 'old@example.com', 100)")
    raw.close()

    const a = await openStore(url)
    const svc = createGameStatsService(a, { now: () => NOW })
    const rec = await svc.recordPlay({ playKey: 'upgrade_test_0001', gameId: 'order', mode: 'daily', userId: 1 })
    assert.equal(rec.recorded, true)
    assert.equal((await svc.publicCounts()).order, 1)

    // Invalid mode violates Postgres-portable CHECK constraint
    await assert.rejects(() => a.run("INSERT INTO game_plays (play_key, game_id, player_key, mode, outcome, created_at) VALUES ('bad1', 'order', 'u:1', 'invalid_mode', 'started', 1)"))
    a.close()

    // Re-opening is idempotent and keeps data
    const b = await openStore(url)
    const svc2 = createGameStatsService(b, { now: () => NOW })
    assert.equal((await svc2.publicCounts()).order, 1)
    b.close()
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('a play keeps no place, device or account for a visitor who asked not to be followed', async () => {
  const { playPrivacy } = await import('./runtime')
  const client = () => ({ city: 'Shiraz' })
  const none = () => undefined
  assert.deepEqual(playPrivacy(none, { id: 7 }, client), { userId: 7, client: { city: 'Shiraz' } })
  assert.deepEqual(playPrivacy(none, null, client), { userId: null, client: { city: 'Shiraz' } })
  assert.deepEqual(playPrivacy((h) => (h === 'dnt' ? '1' : undefined), { id: 7 }, client), { userId: 7, client: undefined })
  assert.deepEqual(playPrivacy((h) => (h === 'sec-gpc' ? '1' : undefined), null, client), { userId: null, client: undefined })
  assert.deepEqual(playPrivacy(none, { id: 7, journeyOff: true }, client), { userId: null, client: undefined })
})
