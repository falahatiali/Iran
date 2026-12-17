/* The games arena, as the page sees it: the shapes a table, a player and a standing have on the wire. The rules of
 * each game live beside the game (lib/nard, lib/morris, lib/moshaereh); the lifecycle of a table (seats, links, idle
 * closing, points) lives on the server (server/arena). Nothing here knows how a table is stored. */
import type { Move, Seat } from '../nard/rules'
import type { NardState } from '../nard/game'

export type GameId = 'nard' | 'morris' | 'moshaereh'
export type ArenaMode = 'friend' | 'random' | 'bot'
export type ArenaStatus = 'waiting' | 'playing' | 'over' | 'closed'
export type ArenaEndReason = 'bear' | 'resign' | 'timeout' | 'idle' | 'win' | 'draw'

/** minutes without a sign of life after which a table is closed (and a player who owes a move forfeits) */
export const IDLE_MINUTES = 15
/** seconds after which a player counts as away */
export const ONLINE_SECONDS = 45

export interface ArenaPlayer {
  name: string
  online: boolean
  bot: boolean
  /** points won in this game, once it is over */
  award: number | null
}

export interface ArenaView<S = NardState, L = Move> {
  code: string
  game: GameId
  mode: ArenaMode
  /** strength of the computer, 1 to 3 (0 when the table is for people) */
  level: number
  status: ArenaStatus
  /** the viewer's seat, or -1 for someone watching */
  seat: Seat | -1
  /** an open seat the viewer may take by opening the link */
  canJoin: boolean
  players: [ArenaPlayer | null, ArenaPlayer | null]
  version: number
  /** the server's clock, so the page can show countdowns without trusting its own */
  now: number
  /** when the table closes if nobody plays; null once it is over or closed */
  idleAt: number | null
  endReason: ArenaEndReason | null
  state: S
  /** the steps the viewer may take now */
  legal: L[]
}

export interface Standing {
  rank: number
  name: string
  points: number
  games: number
  wins: number
  gammons: number
  title: string
  me: boolean
}

export interface Board3 { all: Standing[]; week: Standing[]; me: { rank: number; points: number; games: number; wins: number; title: string; next: { title: string; at: number } | null } | null }

export interface MyGame { code: string; mode: ArenaMode; status: ArenaStatus; opponent: string | null; updatedAt: number; yourTurn: boolean }

/** rank titles by lifetime points: Bozorgmehr is the one the old books name as the maker of nard */
export const TITLES: readonly { at: number; title: string }[] = [
  { at: 0, title: 'نوآموز' },
  { at: 30, title: 'مهره‌چین' },
  { at: 100, title: 'نردباز' },
  { at: 250, title: 'چیره‌دست' },
  { at: 600, title: 'پهلوانِ نرد' },
  { at: 1200, title: 'استادِ نرد' },
  { at: 2500, title: 'بزرگمهر' },
]

export const MORRIS_TITLES: readonly { at: number; title: string }[] = [
  { at: 0, title: 'نوآموز' },
  { at: 30, title: 'سنگ‌چین' },
  { at: 100, title: 'دوزباز' },
  { at: 250, title: 'ردیف‌ساز' },
  { at: 600, title: 'پهلوانِ دوز' },
  { at: 1200, title: 'استادِ دوز' },
  { at: 2500, title: 'نگهبانِ تخت‌جمشید' },
]

export const MOSHAEREH_TITLES: readonly { at: number; title: string }[] = [
  { at: 0, title: 'نوآموز' },
  { at: 30, title: 'بیت‌خوان' },
  { at: 100, title: 'سخن‌سنج' },
  { at: 250, title: 'مشاعره‌گر' },
  { at: 600, title: 'شیرین‌سخن' },
  { at: 1200, title: 'استادِ سخن' },
  { at: 2500, title: 'حافظِ سخن' },
]

export function titlesFor(game: GameId = 'nard'): readonly { at: number; title: string }[] {
  if (game === 'morris') return MORRIS_TITLES
  if (game === 'moshaereh') return MOSHAEREH_TITLES
  return TITLES
}

export function titleFor(points: number, game: GameId = 'nard'): { title: string; next: { title: string; at: number } | null } {
  const list = titlesFor(game)
  let i = 0
  for (let k = 0; k < list.length; k++) if (points >= list[k].at) i = k
  return { title: list[i].title, next: list[i + 1] ?? null }
}

/** points a win is worth: people give more than the computer, and a bigger win gives more */
export const POINTS = { human: 10, bot: [0, 2, 4, 6] as readonly number[], botPerDay: 5, pairPerDay: 3 }
