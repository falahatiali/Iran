/* Canonical catalog and shared types for all games listed on /games.
 * Keeps public counts, client tracking, SQLite/PostgreSQL-portable aggregation and the /admin/games report aligned. */

export const GAME_SLUGS = [
  'nard',
  'moshaereh',
  'dooz',
  'ganjnameh',
  'chistan',
  'quiz',
  'order',
  'mapgame',
  'arash',
] as const

export type GameSlug = (typeof GAME_SLUGS)[number]

export const GAME_MODES = ['solo', 'bot', 'friend', 'random', 'daily', 'quiz'] as const
export type GameMode = (typeof GAME_MODES)[number]

export const GAME_OUTCOMES = ['started', 'completed', 'win', 'loss', 'draw', 'abandoned'] as const
export type GameOutcome = (typeof GAME_OUTCOMES)[number]

export const GAME_END_REASONS = ['win', 'bear', 'resign', 'timeout', 'idle', 'draw', 'completed'] as const
export type GameEndReason = (typeof GAME_END_REASONS)[number]

export const DEVICE_KINDS = ['mobile', 'tablet', 'desktop'] as const
export type DeviceKind = (typeof DEVICE_KINDS)[number]

export const ADMIN_GAMES_RANGES = ['7d', '30d', 'all'] as const
export type AdminGamesRange = (typeof ADMIN_GAMES_RANGES)[number]

export interface GameCatalogEntry {
  readonly id: GameSlug
  readonly name: string
  readonly href: string
  readonly arenaGame?: 'nard' | 'moshaereh' | 'morris'
  readonly category: 'arena' | 'daily' | 'adventure'
  readonly color: string
}

export const GAMES_CATALOG: readonly GameCatalogEntry[] = [
  { id: 'nard', name: 'تخته‌نرد', href: '/games/nard', arenaGame: 'nard', category: 'arena', color: '#f0b429' },
  { id: 'moshaereh', name: 'مشاعرهٔ زنده', href: '/games/moshaereh', arenaGame: 'moshaereh', category: 'arena', color: '#4c8dff' },
  { id: 'dooz', name: 'دوز دوازده‌سنگه', href: '/games/dooz', arenaGame: 'morris', category: 'arena', color: '#2dd4bf' },
  { id: 'ganjnameh', name: 'گنج‌نامه', href: '/ganjnameh', category: 'adventure', color: '#fb7c4c' },
  { id: 'chistan', name: 'چیستان تاریخ', href: '/chistan', category: 'daily', color: '#2fb380' },
  { id: 'quiz', name: 'آزمونک روز', href: '/quiz', category: 'daily', color: '#a78bfa' },
  { id: 'order', name: 'ردیف‌کن', href: '/order', category: 'daily', color: '#f472b6' },
  { id: 'mapgame', name: 'نقشه‌بازی', href: '/mapgame', category: 'daily', color: '#94a3b8' },
  { id: 'arash', name: 'آرش کمانگیر', href: '/games/arash', category: 'adventure', color: '#e07c5a' },
]

export const GAME_BY_ID: Readonly<Record<GameSlug, GameCatalogEntry>> = Object.fromEntries(
  GAMES_CATALOG.map((g) => [g.id, g]),
) as Record<GameSlug, GameCatalogEntry>

export function isGameSlug(v: unknown): v is GameSlug {
  return typeof v === 'string' && (GAME_SLUGS as readonly string[]).includes(v)
}

export function isGameMode(v: unknown): v is GameMode {
  return typeof v === 'string' && (GAME_MODES as readonly string[]).includes(v)
}

export function isGameOutcome(v: unknown): v is GameOutcome {
  return typeof v === 'string' && (GAME_OUTCOMES as readonly string[]).includes(v)
}

export function isGameEndReason(v: unknown): v is GameEndReason {
  return typeof v === 'string' && (GAME_END_REASONS as readonly string[]).includes(v)
}

export function isDeviceKind(v: unknown): v is DeviceKind {
  return typeof v === 'string' && (DEVICE_KINDS as readonly string[]).includes(v)
}

export function isAdminGamesRange(v: unknown): v is AdminGamesRange {
  return typeof v === 'string' && (ADMIN_GAMES_RANGES as readonly string[]).includes(v)
}

/** Map an arena_games.game value to its canonical GameSlug (morris -> dooz). */
export function arenaToSlug(game: string): GameSlug | null {
  if (game === 'nard') return 'nard'
  if (game === 'moshaereh') return 'moshaereh'
  if (game === 'morris' || game === 'dooz') return 'dooz'
  return null
}

/** Public response shape: strictly unique player counts per game slug. */
export type PublicGameStats = Record<GameSlug, number>

export function emptyPublicGameStats(): PublicGameStats {
  return {
    nard: 0,
    moshaereh: 0,
    dooz: 0,
    ganjnameh: 0,
    chistan: 0,
    quiz: 0,
    order: 0,
    mapgame: 0,
    arash: 0,
  }
}

export interface ModeSplit {
  friend: number
  random: number
  bot: number
  solo: number
  daily: number
  quiz: number
}

export interface AdminGameRow {
  id: GameSlug
  name: string
  href: string
  arenaGame: 'nard' | 'moshaereh' | 'morris' | null
  uniquePlayers: number
  totalPlays: number
  completedPlays: number
  completionRate: number
  avgPlaysPerPlayer: number
  avgDurationMs: number | null
  modes: ModeSplit
  lastPlayedAt: number | null
  spark: number[]
}

export interface ArenaGameSummary {
  id: 'nard' | 'moshaereh' | 'dooz'
  name: string
  totalTables: number
  liveWaiting: number
  livePlaying: number
  completedTables: number
  friendTables: number
  randomTables: number
  botTables: number
}

export interface AdminGamesArenaBreakdown {
  liveTables: {
    total: number
    waiting: number
    playing: number
    byGame: Record<'nard' | 'moshaereh' | 'dooz', number>
  }
  modes: {
    friend: number
    random: number
    bot: number
  }
  endReasons: {
    normal: number
    resign: number
    timeout: number
    draw: number
    abandoned: number
  }
  botLevels: {
    level1: number
    level2: number
    level3: number
  }
  byGame: ArenaGameSummary[]
}

export interface CountryStat {
  code: string
  plays: number
  uniquePlayers: number
}

export interface DeviceBreakdown {
  mobile: number
  desktop: number
  tablet: number
  unknown: number
}

export interface AdminRecentPlay {
  id: string
  gameId: GameSlug
  gameName: string
  playerLabel: string
  opponentLabel: string | null
  mode: GameMode
  outcome: GameOutcome
  endReason: GameEndReason | null
  level: number | null
  score: number | null
  movesCount: number | null
  durationMs: number | null
  countryCode: string | null
  city: string | null
  deviceKind: DeviceKind | null
  createdAt: number
  finishedAt: number | null
}

export interface AdminGamesReport {
  range: AdminGamesRange
  generatedAt: number
  kpis: {
    uniquePlayers: number
    totalPlays: number
    completedPlays: number
    completionRate: number
    avgDurationMs: number | null
    liveArenaTables: number
    growth7dPct: number | null
    playsLast7d: number
    playsPrev7d: number
    prevUniquePlayers: number | null
    prevTotalPlays: number | null
    dailyPlaysSpark: number[]
    dailyPlayersSpark: number[]
  }
  daily: {
    days: string[]
    plays: number[]
    uniquePlayers: number[]
  }
  games: AdminGameRow[]
  countries: CountryStat[]
  devices: DeviceBreakdown
  recent: AdminRecentPlay[]
  arena: AdminGamesArenaBreakdown
}
