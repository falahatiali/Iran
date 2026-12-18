/* Unified, PostgreSQL-portable game statistics and rich match/session telemetry over SQLite.
 * Combines game_plays (solo, daily, quiz, adventure, guest & synced arena telemetry) with arena_games
 * (nard, morris->dooz, moshaereh), plus historical ganj_players and game_days rows, with strict
 * unique-player deduplication and zero double-counting. */
import { createHash } from 'node:crypto'
import type { Store } from '../comments/storage/sqlite/client'
import {
  GAMES_CATALOG,
  GAME_BY_ID,
  arenaToSlug,
  emptyPublicGameStats,
  isDeviceKind,
  isGameEndReason,
  isGameMode,
  isGameOutcome,
  isGameSlug,
  type AdminGameRow,
  type AdminGamesRange,
  type AdminGamesReport,
  type AdminRecentPlay,
  type ArenaGameSummary,
  type CountryStat,
  type DeviceBreakdown,
  type DeviceKind,
  type GameEndReason,
  type GameMode,
  type GameOutcome,
  type GameSlug,
  type ModeSplit,
  type PublicGameStats,
} from '../../lib/games/catalog'

const DAY_MS = 86_400_000
const PUBLIC_CACHE_TTL_MS = 30_000
const PLAY_KEY_RE = /^[A-Za-z0-9:_-]{6,64}$/
const COUNTRY_RE = /^[A-Za-z]{2}$/
const tehranFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit' })

/** Convert epoch ms to Tehran YYYY-MM-DD day key. */
export function tehranDayKey(ms: number): string {
  return tehranFmt.format(new Date(ms))
}

/** Build an ordered list of N Tehran YYYY-MM-DD days ending at `nowMs`. */
export function tehranDaySeries(nowMs: number, count: number): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  const todayKey = tehranDayKey(nowMs)
  const [y, m, d] = todayKey.split('-').map(Number)
  const anchorUtc = Date.UTC(y, m - 1, d, 12, 0, 0)
  for (let i = count - 1; i >= 0; i--) {
    const k = tehranDayKey(anchorUtc - i * DAY_MS)
    if (!seen.has(k)) { seen.add(k); out.push(k) }
  }
  return out
}

export function resolvePlayerKey(userId: number | null, playerToken?: string | null, salt = 'ih-game-player-v1'): string | null {
  if (typeof userId === 'number' && Number.isInteger(userId) && userId > 0) return `u:${userId}`
  const raw = typeof playerToken === 'string' ? playerToken.trim() : ''
  if (raw.length < 8 || raw.length > 128) return null
  const hex = createHash('sha256').update(`${salt}:${raw}`).digest('hex').slice(0, 24)
  return `g:${hex}`
}

export interface ClientContext {
  countryCode: string | null
  region: string | null
  city: string | null
  deviceKind: DeviceKind | null
}

function cleanText(raw: string | null | undefined, max = 64): string | null {
  if (!raw) return null
  let text = raw.trim()
  if (text.includes('%')) {
    try { text = decodeURIComponent(text) } catch { /* keep raw */ }
  }
  text = [...text].filter((ch) => { const c = ch.charCodeAt(0); return c >= 32 && c !== 127 }).join('').trim()
  return text ? text.slice(0, max) : null
}

export function parseCountryCode(raw: string | null | undefined): string | null {
  if (!raw) return null
  const up = raw.trim().toUpperCase()
  if (!COUNTRY_RE.test(up) || up === 'XX' || up === 'T1') return null
  return up
}

export function parseDeviceKind(ua: string | null | undefined): DeviceKind | null {
  if (!ua || !ua.trim()) return null
  const s = ua.toLowerCase()
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/.test(s)) return 'tablet'
  if (/mobile|iphone|ipod|blackberry|opera mini|iemobile|wpdesktop|android.*mobile/.test(s)) return 'mobile'
  return 'desktop'
}

/** Extract privacy-safe geo & device context from HTTP headers (never stores raw IP addresses). */
export function extractClientContext(getHeader: (name: string) => string | undefined): ClientContext {
  const countryCode = parseCountryCode(
    getHeader('cf-ipcountry') ?? getHeader('x-vercel-ip-country') ?? getHeader('x-country'),
  )
  const region = cleanText(getHeader('cf-region') ?? getHeader('x-vercel-ip-country-region'), 64)
  const city = cleanText(getHeader('cf-ipcity') ?? getHeader('x-vercel-ip-city'), 64)
  const deviceKind = parseDeviceKind(getHeader('user-agent'))
  return { countryCode, region, city, deviceKind }
}

function clampInt(v: unknown, min: number, max: number): number | null {
  if (typeof v !== 'number' || !Number.isFinite(v)) return null
  const r = Math.round(v)
  return Math.max(min, Math.min(max, r))
}

function sanitizeMeta(meta: unknown): string | null {
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) return null
  try {
    const json = JSON.stringify(meta)
    return json.length <= 512 ? json : null
  } catch {
    return null
  }
}

function isCompletedOutcome(outcome: string): boolean {
  return outcome === 'completed' || outcome === 'win' || outcome === 'loss' || outcome === 'draw'
}

function emptyModes(): ModeSplit {
  return { friend: 0, random: 0, bot: 0, solo: 0, daily: 0, quiz: 0 }
}

function formatBotLabel(level: number | null): string {
  if (level === 1) return 'ربات (تازه‌کار)'
  if (level === 2) return 'ربات (میانه)'
  if (level === 3) return 'ربات (استاد)'
  return 'ربات'
}

function extractArenaMoves(stateJson: string): number | null {
  try {
    const st = JSON.parse(stateJson) as { turns?: unknown; history?: unknown }
    if (Array.isArray(st.turns) && st.turns.length >= 2) {
      const sum = Number(st.turns[0]) + Number(st.turns[1])
      if (Number.isFinite(sum) && sum >= 0) return Math.round(sum)
    }
    if (Array.isArray(st.history)) return st.history.length
  } catch { /* ignore malformed state */ }
  return null
}

export interface RecordPlayInput {
  playKey: string
  gameId: string
  mode?: string
  level?: number | null
  userId: number | null
  playerToken?: string | null
  opponentUserId?: number | null
  opponentKey?: string | null
  arenaGameId?: number | null
  matchCode?: string | null
  client?: Partial<ClientContext>
  meta?: Record<string, string | number | boolean> | null
}

export interface FinishPlayInput {
  playKey: string
  gameId: string
  mode?: string
  outcome: string
  endReason?: string | null
  level?: number | null
  score?: number | null
  movesCount?: number | null
  durationMs?: number | null
  userId: number | null
  playerToken?: string | null
  opponentUserId?: number | null
  opponentKey?: string | null
  arenaGameId?: number | null
  matchCode?: string | null
  client?: Partial<ClientContext>
  meta?: Record<string, string | number | boolean> | null
}

interface UnifiedPlay {
  gameId: GameSlug
  players: string[]
  mode: GameMode
  completed: boolean
  level: number | null
  durationMs: number | null
  countryCode: string | null
  deviceKind: DeviceKind | null
  createdAt: number
  day: string
}

interface GamePlayDbRow {
  play_key: string
  game_id: string
  player_key: string
  user_id: number | null
  opponent_user_id: number | null
  opponent_key: string | null
  arena_game_id: number | null
  match_code: string | null
  mode: string
  outcome: string
  end_reason: string | null
  level: number | null
  score: number | null
  moves_count: number | null
  duration_ms: number | null
  country_code: string | null
  region: string | null
  city: string | null
  device_kind: string | null
  created_at: number
  finished_at: number | null
  player_name: string | null
  opponent_name: string | null
}

interface ArenaGameDbRow {
  id: number
  code: string
  game: string
  mode: string
  level: number
  status: string
  seat0: number | null
  seat1: number | null
  state: string
  created_at: number
  updated_at: number
  ended_at: number | null
  end_reason: string | null
  winner: number | null
  name0: string | null
  name1: string | null
}

interface GanjPlayerDbRow {
  user_id: number
  started_at: number
  last_at: number
  finished_at: number | null
}

interface GameDayDbRow {
  user_id: number
  game: string
  day: string
  done: number
  updated_at: number
}

export function createGameStatsService(db: Store, opts?: { now?: () => number; salt?: string; cacheTtlMs?: number }) {
  const now = opts?.now ?? (() => Date.now())
  const salt = opts?.salt ?? 'ih-game-player-v1'
  const cacheTtlMs = opts?.cacheTtlMs ?? PUBLIC_CACHE_TTL_MS

  let publicCache: { at: number; data: PublicGameStats } | null = null

  function invalidateCache() {
    publicCache = null
  }

  return {
    invalidateCache,

    async recordPlay(input: RecordPlayInput): Promise<{ recorded: boolean }> {
      if (!isGameSlug(input.gameId) || typeof input.playKey !== 'string' || !PLAY_KEY_RE.test(input.playKey)) {
        return { recorded: false }
      }
      const playerKey = resolvePlayerKey(input.userId, input.playerToken, salt)
      if (!playerKey) return { recorded: false }
      const mode: GameMode = isGameMode(input.mode) ? input.mode : 'solo'
      const level = clampInt(input.level, 1, 3)
      const opponentUserId = typeof input.opponentUserId === 'number' && Number.isInteger(input.opponentUserId) && input.opponentUserId > 0 ? input.opponentUserId : null
      const opponentKey = typeof input.opponentKey === 'string' && input.opponentKey.trim()
        ? input.opponentKey.trim().slice(0, 64)
        : opponentUserId ? `u:${opponentUserId}` : mode === 'bot' ? `bot:${level ?? 2}` : null
      const arenaGameId = typeof input.arenaGameId === 'number' && Number.isInteger(input.arenaGameId) && input.arenaGameId > 0 ? input.arenaGameId : null
      const matchCode = typeof input.matchCode === 'string' && input.matchCode.trim() ? input.matchCode.trim().slice(0, 32) : null
      const countryCode = parseCountryCode(input.client?.countryCode)
      const region = cleanText(input.client?.region, 64)
      const city = cleanText(input.client?.city, 64)
      const deviceKind = isDeviceKind(input.client?.deviceKind) ? input.client.deviceKind : null
      const metaJson = sanitizeMeta(input.meta)
      const ts = now()

      const changed = await db.run(
        `INSERT INTO game_plays (
           play_key, game_id, player_key, user_id, opponent_user_id, opponent_key,
           arena_game_id, match_code, mode, outcome, level,
           country_code, region, city, device_kind, meta_json, created_at
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'started', ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (play_key) DO NOTHING`,
        [
          input.playKey, input.gameId, playerKey, input.userId, opponentUserId, opponentKey,
          arenaGameId, matchCode, mode, level,
          countryCode, region, city, deviceKind, metaJson, ts,
        ],
      )
      if (changed > 0) invalidateCache()
      return { recorded: changed > 0 }
    },

    async finishPlay(input: FinishPlayInput): Promise<{ updated: boolean }> {
      if (!isGameSlug(input.gameId) || typeof input.playKey !== 'string' || !PLAY_KEY_RE.test(input.playKey)) {
        return { updated: false }
      }
      const outcome: GameOutcome = isGameOutcome(input.outcome) && input.outcome !== 'started' ? input.outcome : 'completed'
      const endReason: GameEndReason | null = isGameEndReason(input.endReason)
        ? input.endReason
        : outcome === 'draw' ? 'draw' : outcome === 'abandoned' ? 'idle' : outcome === 'win' ? 'win' : 'completed'
      const score = clampInt(input.score, -10_000, 1_000_000)
      const movesCount = clampInt(input.movesCount, 0, 100_000)
      const durationMs = clampInt(input.durationMs, 0, DAY_MS)
      const level = clampInt(input.level, 1, 3)
      const countryCode = parseCountryCode(input.client?.countryCode)
      const region = cleanText(input.client?.region, 64)
      const city = cleanText(input.client?.city, 64)
      const deviceKind = isDeviceKind(input.client?.deviceKind) ? input.client.deviceKind : null
      const metaJson = sanitizeMeta(input.meta)
      const ts = now()

      const updated = await db.run(
        `UPDATE game_plays
         SET outcome = ?,
             end_reason = COALESCE(?, end_reason),
             score = COALESCE(?, score),
             moves_count = COALESCE(?, moves_count),
             duration_ms = COALESCE(?, duration_ms),
             level = COALESCE(?, level),
             country_code = COALESCE(country_code, ?),
             region = COALESCE(region, ?),
             city = COALESCE(city, ?),
             device_kind = COALESCE(device_kind, ?),
             meta_json = COALESCE(?, meta_json),
             finished_at = ?
         WHERE play_key = ? AND game_id = ?`,
        [
          outcome, endReason, score, movesCount, durationMs, level,
          countryCode, region, city, deviceKind, metaJson, ts,
          input.playKey, input.gameId,
        ],
      )
      if (updated > 0) {
        invalidateCache()
        return { updated: true }
      }

      // Start event may have been missed or dropped: insert idempotently as finished.
      const playerKey = resolvePlayerKey(input.userId, input.playerToken, salt)
      if (!playerKey) return { updated: false }
      const mode: GameMode = isGameMode(input.mode) ? input.mode : 'solo'
      const opponentUserId = typeof input.opponentUserId === 'number' && Number.isInteger(input.opponentUserId) && input.opponentUserId > 0 ? input.opponentUserId : null
      const opponentKey = typeof input.opponentKey === 'string' && input.opponentKey.trim()
        ? input.opponentKey.trim().slice(0, 64)
        : opponentUserId ? `u:${opponentUserId}` : mode === 'bot' ? `bot:${level ?? 2}` : null
      const arenaGameId = typeof input.arenaGameId === 'number' && Number.isInteger(input.arenaGameId) && input.arenaGameId > 0 ? input.arenaGameId : null
      const matchCode = typeof input.matchCode === 'string' && input.matchCode.trim() ? input.matchCode.trim().slice(0, 32) : null

      const inserted = await db.run(
        `INSERT INTO game_plays (
           play_key, game_id, player_key, user_id, opponent_user_id, opponent_key,
           arena_game_id, match_code, mode, outcome, end_reason, level, score, moves_count, duration_ms,
           country_code, region, city, device_kind, meta_json, created_at, finished_at
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (play_key) DO NOTHING`,
        [
          input.playKey, input.gameId, playerKey, input.userId, opponentUserId, opponentKey,
          arenaGameId, matchCode, mode, outcome, endReason, level, score, movesCount, durationMs,
          countryCode, region, city, deviceKind, metaJson, ts, ts,
        ],
      )
      if (inserted > 0) invalidateCache()
      return { updated: inserted > 0 }
    },

    /** Sync an arena_games table into game_plays with full opponent, moves, duration and client context. */
    async syncArenaMatch(code: string, client?: Partial<ClientContext>): Promise<{ synced: boolean }> {
      if (!code || typeof code !== 'string') return { synced: false }
      const row = await db.get<ArenaGameDbRow>(
        `SELECT id, code, game, mode, level, status, seat0, seat1, state, created_at, updated_at, ended_at, end_reason, winner
         FROM arena_games WHERE code = ?`,
        [code],
      )
      if (!row || row.seat0 == null) return { synced: false }
      const gameId = arenaToSlug(String(row.game))
      if (!gameId) return { synced: false }

      const playKey = `arena:${row.code}`
      const mode: GameMode = row.mode === 'friend' || row.mode === 'random' || row.mode === 'bot' ? row.mode : 'friend'
      const level = row.mode === 'bot' ? clampInt(Number(row.level), 1, 3) : null
      const opponentUserId = row.seat1 != null && Number(row.seat1) !== Number(row.seat0) ? Number(row.seat1) : null
      const opponentKey = opponentUserId ? `u:${opponentUserId}` : mode === 'bot' ? `bot:${level ?? 2}` : null

      let outcome: GameOutcome = 'started'
      if (row.status === 'over') {
        outcome = row.winner === 0 ? 'win' : row.winner === 1 ? 'loss' : 'draw'
      } else if (row.status === 'closed') {
        outcome = 'abandoned'
      }

      const endReason: GameEndReason | null = row.end_reason && isGameEndReason(row.end_reason)
        ? row.end_reason
        : row.status === 'closed' ? 'idle' : null

      const movesCount = extractArenaMoves(String(row.state ?? ''))
      const endTs = row.ended_at != null ? Number(row.ended_at) : row.status === 'closed' ? Number(row.updated_at) : null
      const durationMs = endTs != null ? clampInt(endTs - Number(row.created_at), 0, DAY_MS) : null
      const countryCode = parseCountryCode(client?.countryCode)
      const region = cleanText(client?.region, 64)
      const city = cleanText(client?.city, 64)
      const deviceKind = isDeviceKind(client?.deviceKind) ? client.deviceKind : null

      await db.run(
        `INSERT INTO game_plays (
           play_key, game_id, player_key, user_id, opponent_user_id, opponent_key,
           arena_game_id, match_code, mode, outcome, end_reason, level, moves_count, duration_ms,
           country_code, region, city, device_kind, created_at, finished_at
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (play_key) DO UPDATE SET
           opponent_user_id = COALESCE(excluded.opponent_user_id, game_plays.opponent_user_id),
           opponent_key = COALESCE(excluded.opponent_key, game_plays.opponent_key),
           outcome = excluded.outcome,
           end_reason = COALESCE(excluded.end_reason, game_plays.end_reason),
           moves_count = COALESCE(excluded.moves_count, game_plays.moves_count),
           duration_ms = COALESCE(excluded.duration_ms, game_plays.duration_ms),
           country_code = COALESCE(game_plays.country_code, excluded.country_code),
           region = COALESCE(game_plays.region, excluded.region),
           city = COALESCE(game_plays.city, excluded.city),
           device_kind = COALESCE(game_plays.device_kind, excluded.device_kind),
           finished_at = COALESCE(excluded.finished_at, game_plays.finished_at)`,
        [
          playKey, gameId, `u:${Number(row.seat0)}`, Number(row.seat0), opponentUserId, opponentKey,
          Number(row.id), row.code, mode, outcome, endReason, level, movesCount, durationMs,
          countryCode, region, city, deviceKind, Number(row.created_at), endTs,
        ],
      )
      invalidateCache()
      return { synced: true }
    },

    async publicCounts(): Promise<PublicGameStats> {
      const ts = now()
      if (publicCache && ts - publicCache.at < cacheTtlMs) {
        return { ...publicCache.data }
      }
      // Standard SQL UNION across all play sources; deduplicates both player_key and human opponent_key.
      const rows = await db.all<{ game_id: string; players: number }>(`
        SELECT game_id, COUNT(DISTINCT player_key) AS players
        FROM (
          SELECT game_id, player_key FROM game_plays
          UNION
          SELECT game_id, opponent_key AS player_key
          FROM game_plays
          WHERE opponent_key IS NOT NULL AND (opponent_key LIKE 'u:%' OR opponent_key LIKE 'g:%')
          UNION
          SELECT CASE game WHEN 'morris' THEN 'dooz' ELSE game END AS game_id, 'u:' || seat0 AS player_key
          FROM arena_games WHERE seat0 IS NOT NULL
          UNION
          SELECT CASE game WHEN 'morris' THEN 'dooz' ELSE game END AS game_id, 'u:' || seat1 AS player_key
          FROM arena_games WHERE seat1 IS NOT NULL
          UNION
          SELECT 'ganjnameh' AS game_id, 'u:' || user_id AS player_key
          FROM ganj_players
          UNION
          SELECT game AS game_id, 'u:' || user_id AS player_key
          FROM game_days WHERE game IN ('chistan', 'quiz')
        ) AS combined_players
        GROUP BY game_id
      `)
      const out = emptyPublicGameStats()
      for (const r of rows) {
        if (isGameSlug(r.game_id)) out[r.game_id] = Math.max(0, Number(r.players) || 0)
      }
      publicCache = { at: ts, data: out }
      return { ...out }
    },

    async adminReport(range: AdminGamesRange = '30d'): Promise<AdminGamesReport> {
      const ts = now()
      const [gpRows, arenaRows, ganjRows, dayRows] = await Promise.all([
        db.all<GamePlayDbRow>(`
          SELECT gp.play_key, gp.game_id, gp.player_key, gp.user_id, gp.opponent_user_id, gp.opponent_key,
                 gp.arena_game_id, gp.match_code, gp.mode, gp.outcome, gp.end_reason, gp.level,
                 gp.score, gp.moves_count, gp.duration_ms, gp.country_code, gp.region, gp.city, gp.device_kind,
                 gp.created_at, gp.finished_at,
                 COALESCE(u1.display_name, u1.username) AS player_name,
                 COALESCE(u2.display_name, u2.username) AS opponent_name
          FROM game_plays gp
          LEFT JOIN users u1 ON u1.id = gp.user_id
          LEFT JOIN users u2 ON u2.id = gp.opponent_user_id
        `),
        db.all<ArenaGameDbRow>(`
          SELECT g.id, g.code, g.game, g.mode, g.level, g.status, g.seat0, g.seat1, g.state,
                 g.created_at, g.updated_at, g.ended_at, g.end_reason, g.winner,
                 COALESCE(u0.display_name, u0.username) AS name0,
                 COALESCE(u1.display_name, u1.username) AS name1
          FROM arena_games g
          LEFT JOIN users u0 ON u0.id = g.seat0
          LEFT JOIN users u1 ON u1.id = g.seat1
        `),
        db.all<GanjPlayerDbRow>('SELECT user_id, started_at, last_at, finished_at FROM ganj_players'),
        db.all<GameDayDbRow>("SELECT user_id, game, day, done, updated_at FROM game_days WHERE game IN ('chistan', 'quiz')"),
      ])

      // Build unified plays list with zero double-counting across sources.
      const plays: UnifiedPlay[] = []
      const arenaCodesInPlays = new Set<string>()
      const ganjUsersWithPlays = new Set<number>()
      const dailyKeysWithPlays = new Set<string>()
      const recentCandidates: AdminRecentPlay[] = []

      for (const r of gpRows) {
        if (!isGameSlug(r.game_id)) continue
        const createdAt = Number(r.created_at) || 0
        const day = tehranDayKey(createdAt)
        const mode: GameMode = isGameMode(r.mode) ? r.mode : 'solo'
        if (r.match_code) arenaCodesInPlays.add(String(r.match_code))
        if (r.game_id === 'ganjnameh' && r.user_id != null) ganjUsersWithPlays.add(Number(r.user_id))
        if ((r.game_id === 'chistan' || r.game_id === 'quiz') && r.user_id != null) {
          dailyKeysWithPlays.add(`${r.game_id}:${r.user_id}:${day}`)
        }
        const seatPlayers = [String(r.player_key)]
        if (r.opponent_key && (r.opponent_key.startsWith('u:') || r.opponent_key.startsWith('g:')) && r.opponent_key !== r.player_key) {
          seatPlayers.push(String(r.opponent_key))
        }
        const durationMs = r.duration_ms != null && Number(r.duration_ms) > 0 ? Number(r.duration_ms) : null
        const countryCode = parseCountryCode(r.country_code)
        const deviceKind = isDeviceKind(r.device_kind) ? r.device_kind : null

        plays.push({
          gameId: r.game_id,
          players: seatPlayers,
          mode,
          completed: isCompletedOutcome(String(r.outcome)),
          level: r.level == null ? null : Number(r.level),
          durationMs,
          countryCode,
          deviceKind,
          createdAt,
          day,
        })

        const opponentLabel = r.opponent_name
          ? String(r.opponent_name)
          : r.opponent_key?.startsWith('bot:')
            ? formatBotLabel(r.level == null ? Number(r.opponent_key.slice(4)) || null : Number(r.level))
            : mode === 'bot'
              ? formatBotLabel(r.level == null ? null : Number(r.level))
              : r.opponent_user_id != null
                ? 'کاربر عضو'
                : null

        recentCandidates.push({
          id: String(r.play_key),
          gameId: r.game_id,
          gameName: GAME_BY_ID[r.game_id].name,
          playerLabel: r.player_name ? String(r.player_name) : r.user_id != null ? 'کاربر عضو' : 'مهمان',
          opponentLabel,
          mode,
          outcome: isGameOutcome(r.outcome) ? r.outcome : 'started',
          endReason: isGameEndReason(r.end_reason) ? r.end_reason : null,
          level: r.level == null ? null : Number(r.level),
          score: r.score == null ? null : Number(r.score),
          movesCount: r.moves_count == null ? null : Number(r.moves_count),
          durationMs,
          countryCode,
          city: r.city ? String(r.city) : null,
          deviceKind,
          createdAt,
          finishedAt: r.finished_at == null ? null : Number(r.finished_at),
        })
      }

      // Include unlinked historical arena_games rows (never double-counting synced match_code rows)
      for (const r of arenaRows) {
        if (arenaCodesInPlays.has(String(r.code))) continue
        const gameId = arenaToSlug(String(r.game))
        if (!gameId) continue
        const createdAt = Number(r.created_at) || 0
        const seats: string[] = []
        if (r.seat0 != null) seats.push(`u:${Number(r.seat0)}`)
        if (r.seat1 != null && Number(r.seat1) !== Number(r.seat0)) seats.push(`u:${Number(r.seat1)}`)
        const mode: GameMode = r.mode === 'friend' || r.mode === 'random' || r.mode === 'bot' ? r.mode : 'friend'
        const endTs = r.ended_at != null ? Number(r.ended_at) : null
        const durationMs = endTs != null && endTs > createdAt ? Math.min(DAY_MS, endTs - createdAt) : null
        const level = Number(r.level) > 0 ? Number(r.level) : null

        plays.push({
          gameId,
          players: seats,
          mode,
          completed: String(r.status) === 'over',
          level,
          durationMs,
          countryCode: null,
          deviceKind: null,
          createdAt,
          day: tehranDayKey(createdAt),
        })

        const outcome: GameOutcome = r.status === 'over'
          ? (r.winner === 0 ? 'win' : r.winner === 1 ? 'loss' : 'draw')
          : r.status === 'closed' ? 'abandoned' : 'started'

        recentCandidates.push({
          id: `arena:${r.code}`,
          gameId,
          gameName: GAME_BY_ID[gameId].name,
          playerLabel: r.name0 ? String(r.name0) : r.seat0 != null ? 'کاربر عضو' : 'مهمان',
          opponentLabel: r.name1 ? String(r.name1) : mode === 'bot' ? formatBotLabel(level) : r.seat1 != null ? 'کاربر عضو' : null,
          mode,
          outcome,
          endReason: isGameEndReason(r.end_reason) ? r.end_reason : r.status === 'closed' ? 'idle' : null,
          level,
          score: null,
          movesCount: extractArenaMoves(String(r.state ?? '')),
          durationMs,
          countryCode: null,
          city: null,
          deviceKind: null,
          createdAt,
          finishedAt: endTs,
        })
      }

      // Historical ganj_players not yet represented in game_plays
      for (const r of ganjRows) {
        const uid = Number(r.user_id)
        if (ganjUsersWithPlays.has(uid)) continue
        const createdAt = Number(r.started_at || r.last_at) || 0
        plays.push({
          gameId: 'ganjnameh',
          players: [`u:${uid}`],
          mode: 'solo',
          completed: r.finished_at != null,
          level: null,
          durationMs: null,
          countryCode: null,
          deviceKind: null,
          createdAt,
          day: tehranDayKey(createdAt),
        })
      }

      // Historical game_days (chistan, quiz) not already covered in game_plays
      for (const r of dayRows) {
        const gameId = r.game === 'chistan' || r.game === 'quiz' ? r.game : null
        if (!gameId) continue
        const uid = Number(r.user_id)
        const day = String(r.day)
        if (dailyKeysWithPlays.has(`${gameId}:${uid}:${day}`)) continue
        const createdAt = Number(r.updated_at) || 0
        plays.push({
          gameId,
          players: [`u:${uid}`],
          mode: gameId === 'quiz' ? 'quiz' : 'daily',
          completed: Number(r.done) === 1,
          level: null,
          durationMs: null,
          countryCode: null,
          deviceKind: null,
          createdAt,
          day: tehranDayKey(createdAt),
        })
      }

      // Determine day buckets and window boundaries
      const rangeDays = range === '7d' ? 7 : range === '30d' ? 30 : null
      let days: string[]
      if (rangeDays != null) {
        days = tehranDaySeries(ts, rangeDays)
      } else {
        let minCreated = ts
        for (const p of plays) if (p.createdAt > 0 && p.createdAt < minCreated) minCreated = p.createdAt
        const span = Math.max(7, Math.min(90, Math.ceil((ts - minCreated) / DAY_MS) + 1))
        days = tehranDaySeries(ts, span)
      }
      const startDay = rangeDays != null ? days[0] : null
      const dayIndex = new Map<string, number>(days.map((d, i) => [d, i]))

      let prevStartDay: string | null = null
      let prevEndDay: string | null = null
      if (rangeDays != null) {
        const prevSeries = tehranDaySeries(ts, rangeDays * 2)
        prevStartDay = prevSeries[0]
        prevEndDay = prevSeries[rangeDays - 1]
      }

      // 7d growth always compares the last 7 Tehran days vs the 7 Tehran days before that
      const last14 = tehranDaySeries(ts, 14)
      const last7Set = new Set(last14.slice(7))
      const prev7Set = new Set(last14.slice(0, 7))
      let playsLast7d = 0
      let playsPrev7d = 0

      // Window aggregators
      const allWindowPlayers = new Set<string>()
      const prevWindowPlayers = new Set<string>()
      let totalPlays = 0
      let completedPlays = 0
      let prevTotalPlays = 0
      let totalDurationSum = 0
      let totalDurationCount = 0

      const dailyPlays = days.map(() => 0)
      const dailyPlayerSets = days.map(() => new Set<string>())
      const countryMap = new Map<string, { plays: number; players: Set<string> }>()
      const devices: DeviceBreakdown = { mobile: 0, desktop: 0, tablet: 0, unknown: 0 }

      const perGame = new Map<GameSlug, {
        players: Set<string>
        totalPlays: number
        completedPlays: number
        durationSum: number
        durationCount: number
        modes: ModeSplit
        lastPlayedAt: number | null
        spark: number[]
      }>()

      const sparkDays = days.length <= 30 ? days : days.slice(-30)
      const sparkIndex = new Map<string, number>(sparkDays.map((d, i) => [d, i]))
      for (const g of GAMES_CATALOG) {
        perGame.set(g.id, {
          players: new Set<string>(),
          totalPlays: 0,
          completedPlays: 0,
          durationSum: 0,
          durationCount: 0,
          modes: emptyModes(),
          lastPlayedAt: null,
          spark: sparkDays.map(() => 0),
        })
      }

      for (const p of plays) {
        if (last7Set.has(p.day)) playsLast7d++
        else if (prev7Set.has(p.day)) playsPrev7d++

        if (prevStartDay && prevEndDay && p.day >= prevStartDay && p.day <= prevEndDay) {
          prevTotalPlays++
          for (const pk of p.players) prevWindowPlayers.add(pk)
        }

        if (startDay && p.day < startDay) continue

        totalPlays++
        if (p.completed) completedPlays++
        if (p.durationMs != null && p.durationMs > 0) {
          totalDurationSum += p.durationMs
          totalDurationCount++
        }
        for (const pk of p.players) allWindowPlayers.add(pk)

        if (p.countryCode) {
          let c = countryMap.get(p.countryCode)
          if (!c) { c = { plays: 0, players: new Set<string>() }; countryMap.set(p.countryCode, c) }
          c.plays++
          for (const pk of p.players) c.players.add(pk)
        }

        if (p.deviceKind === 'mobile') devices.mobile++
        else if (p.deviceKind === 'desktop') devices.desktop++
        else if (p.deviceKind === 'tablet') devices.tablet++
        else devices.unknown++

        const di = dayIndex.get(p.day)
        if (di != null) {
          dailyPlays[di]++
          for (const pk of p.players) dailyPlayerSets[di].add(pk)
        }

        const bucket = perGame.get(p.gameId)!
        bucket.totalPlays++
        if (p.completed) bucket.completedPlays++
        if (p.durationMs != null && p.durationMs > 0) {
          bucket.durationSum += p.durationMs
          bucket.durationCount++
        }
        for (const pk of p.players) bucket.players.add(pk)
        bucket.modes[p.mode] = (bucket.modes[p.mode] ?? 0) + 1
        if (p.createdAt > 0 && (bucket.lastPlayedAt == null || p.createdAt > bucket.lastPlayedAt)) {
          bucket.lastPlayedAt = p.createdAt
        }
        const si = sparkIndex.get(p.day)
        if (si != null) bucket.spark[si]++
      }

      const dailyUniquePlayers = dailyPlayerSets.map((s) => s.size)
      const games: AdminGameRow[] = GAMES_CATALOG.map((g) => {
        const b = perGame.get(g.id)!
        const uniquePlayers = b.players.size
        const completionRate = b.totalPlays > 0 ? Math.round((b.completedPlays / b.totalPlays) * 100) : 0
        const avgPlaysPerPlayer = uniquePlayers > 0 ? Math.round((b.totalPlays / uniquePlayers) * 10) / 10 : 0
        const avgDurationMs = b.durationCount > 0 ? Math.round(b.durationSum / b.durationCount) : null
        return {
          id: g.id,
          name: g.name,
          href: g.href,
          arenaGame: g.arenaGame ?? null,
          uniquePlayers,
          totalPlays: b.totalPlays,
          completedPlays: b.completedPlays,
          completionRate,
          avgPlaysPerPlayer,
          avgDurationMs,
          modes: b.modes,
          lastPlayedAt: b.lastPlayedAt,
          spark: b.spark,
        }
      })

      const countries: CountryStat[] = [...countryMap.entries()]
        .map(([code, v]) => ({ code, plays: v.plays, uniquePlayers: v.players.size }))
        .sort((a, b) => b.plays - a.plays || b.uniquePlayers - a.uniquePlayers)
        .slice(0, 10)

      const recent: AdminRecentPlay[] = recentCandidates
        .filter((r) => !startDay || tehranDayKey(r.createdAt) >= startDay)
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 20)

      // Arena deep-dive (live tables are always real-time; historical breakdowns respect the selected range)
      const liveByGame: Record<'nard' | 'moshaereh' | 'dooz', number> = { nard: 0, moshaereh: 0, dooz: 0 }
      let liveWaiting = 0
      let livePlaying = 0
      const arenaModes = { friend: 0, random: 0, bot: 0 }
      const endReasons = { normal: 0, resign: 0, timeout: 0, draw: 0, abandoned: 0 }
      const botLevels = { level1: 0, level2: 0, level3: 0 }
      const arenaByGameMap: Record<'nard' | 'moshaereh' | 'dooz', ArenaGameSummary> = {
        nard: { id: 'nard', name: 'تخته‌نرد', totalTables: 0, liveWaiting: 0, livePlaying: 0, completedTables: 0, friendTables: 0, randomTables: 0, botTables: 0 },
        moshaereh: { id: 'moshaereh', name: 'مشاعرهٔ زنده', totalTables: 0, liveWaiting: 0, livePlaying: 0, completedTables: 0, friendTables: 0, randomTables: 0, botTables: 0 },
        dooz: { id: 'dooz', name: 'دوز دوازده‌سنگه', totalTables: 0, liveWaiting: 0, livePlaying: 0, completedTables: 0, friendTables: 0, randomTables: 0, botTables: 0 },
      }

      for (const r of arenaRows) {
        const slug = arenaToSlug(String(r.game))
        if (slug !== 'nard' && slug !== 'moshaereh' && slug !== 'dooz') continue
        const summary = arenaByGameMap[slug]

        if (r.status === 'waiting') {
          liveWaiting++
          liveByGame[slug]++
          summary.liveWaiting++
        } else if (r.status === 'playing') {
          livePlaying++
          liveByGame[slug]++
          summary.livePlaying++
        }

        const day = tehranDayKey(Number(r.created_at) || 0)
        if (startDay && day < startDay) continue

        summary.totalTables++
        if (r.mode === 'friend') { arenaModes.friend++; summary.friendTables++ }
        else if (r.mode === 'random') { arenaModes.random++; summary.randomTables++ }
        else if (r.mode === 'bot') {
          arenaModes.bot++
          summary.botTables++
          const lv = Number(r.level)
          if (lv === 1) botLevels.level1++
          else if (lv === 2) botLevels.level2++
          else if (lv === 3) botLevels.level3++
        }

        if (r.status === 'over') {
          summary.completedTables++
          const reason = String(r.end_reason ?? '')
          if (reason === 'bear' || reason === 'win') endReasons.normal++
          else if (reason === 'resign') endReasons.resign++
          else if (reason === 'timeout') endReasons.timeout++
          else if (reason === 'draw') endReasons.draw++
          else endReasons.abandoned++
        } else if (r.status === 'closed') {
          endReasons.abandoned++
        }
      }

      // Include solo (non-arena) bot difficulty plays for arena games
      for (const r of gpRows) {
        if (r.match_code) continue // already counted in arenaRows above
        if (r.game_id !== 'nard' && r.game_id !== 'moshaereh' && r.game_id !== 'dooz') continue
        if (r.mode !== 'bot') continue
        const day = tehranDayKey(Number(r.created_at) || 0)
        if (startDay && day < startDay) continue
        const lv = Number(r.level)
        if (lv === 1) botLevels.level1++
        else if (lv === 2) botLevels.level2++
        else if (lv === 3) botLevels.level3++
      }

      const growth7dPct = playsPrev7d > 0
        ? Math.round(((playsLast7d - playsPrev7d) / playsPrev7d) * 100)
        : null

      return {
        range,
        generatedAt: ts,
        kpis: {
          uniquePlayers: allWindowPlayers.size,
          totalPlays,
          completedPlays,
          completionRate: totalPlays > 0 ? Math.round((completedPlays / totalPlays) * 100) : 0,
          avgDurationMs: totalDurationCount > 0 ? Math.round(totalDurationSum / totalDurationCount) : null,
          liveArenaTables: liveWaiting + livePlaying,
          growth7dPct,
          playsLast7d,
          playsPrev7d,
          prevUniquePlayers: rangeDays != null ? prevWindowPlayers.size : null,
          prevTotalPlays: rangeDays != null ? prevTotalPlays : null,
          dailyPlaysSpark: dailyPlays.slice(-14),
          dailyPlayersSpark: dailyUniquePlayers.slice(-14),
        },
        daily: {
          days,
          plays: dailyPlays,
          uniquePlayers: dailyUniquePlayers,
        },
        games,
        countries,
        devices,
        recent,
        arena: {
          liveTables: {
            total: liveWaiting + livePlaying,
            waiting: liveWaiting,
            playing: livePlaying,
            byGame: liveByGame,
          },
          modes: arenaModes,
          endReasons,
          botLevels,
          byGame: [arenaByGameMap.nard, arenaByGameMap.moshaereh, arenaByGameMap.dooz],
        },
      }
    },
  }
}

export type GameStatsService = ReturnType<typeof createGameStatsService>
