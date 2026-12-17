/* «دوئل دوستان» on the server: make a duel, read it, and take a play. The server never trusts a score: it gets the
 * picks and counts them itself from the duel's seed. A player is a random key from the browser; a duel is played
 * once per key. A reader who has not played sees who is in the duel but not the scores, so the link gives nothing
 * away. Duels are kept for ninety days. */
import { AppError } from '../comments/errors'
import { cleanMs, cleanPicks, CODE_ALPHABET, DUEL_CODE, duelName, MAX_PLAYERS, PLAYER_KEY, rankPlays, scoreOf, type DuelView } from '../../lib/duel/model'
import type { DuelStore } from './store'

const DAY = 24 * 3600_000
export const KEEP_DAYS = 90
/** duels one browser may make in a day */
export const MAKE_PER_DAY = 40

export interface DuelDeps {
  store: DuelStore
  now?: () => number
  /** a number in [0, 1) */
  chance?: () => number
}

export function createDuels({ store, now = Date.now, chance = Math.random }: DuelDeps) {
  const newCode = () => Array.from({ length: 7 }, () => CODE_ALPHABET[Math.floor(chance() * CODE_ALPHABET.length)]).join('')
  const key = (player: unknown): string => {
    if (typeof player !== 'string' || !PLAYER_KEY.test(player)) throw new AppError('invalid_input')
    return player
  }
  const find = async (code: unknown) => {
    if (typeof code !== 'string' || !DUEL_CODE.test(code)) throw new AppError('not_found')
    const d = await store.byCode(code)
    if (!d) throw new AppError('not_found')
    return d
  }
  async function view(code: string, player: string): Promise<DuelView> {
    const d = await find(code)
    const rows = await store.plays(d.id)
    const mine = rows.find((p) => p.player === player) ?? null
    const host = rows.find((p) => p.player === d.host)?.name ?? null
    const plays = rankPlays(rows.map((p) => ({ name: p.name, score: p.score, ms: p.ms, at: p.at, mine: p.player === player, host: p.player === d.host })))
    return { code: d.code, seed: d.seed, host, players: rows.length, played: !!mine, picks: mine?.picks ?? null, plays: mine ? plays : [] }
  }

  return {
    /** A new duel with the host's own play in it. */
    async make(input: { player: unknown; seed: unknown; name?: unknown; picks: unknown; ms: unknown }): Promise<DuelView> {
      const player = key(input.player)
      const seed = Number(input.seed)
      if (!Number.isInteger(seed) || seed < 1 || seed > 0x7fffffff) throw new AppError('invalid_input')
      const picks = cleanPicks(seed, input.picks)
      if (!picks) throw new AppError('invalid_input')
      const t = now()
      if (await store.madeSince(player, t - DAY) >= MAKE_PER_DAY) throw new AppError('too_many_requests')
      let code = newCode()
      for (let i = 0; !(await store.insertDuel({ code, seed, host: player, now: t })); i++) {
        if (i >= 5) throw new AppError('too_many_requests')
        code = newCode()
      }
      const d = (await store.byCode(code))!
      await store.insertPlay(d.id, { player, name: duelName(input.name), picks, score: scoreOf(seed, picks), ms: cleanMs(input.ms), at: t })
      return view(code, player)
    },

    /** The duel as this reader may see it. */
    async get(input: { code: unknown; player: unknown }): Promise<DuelView> {
      return view(String(input.code), key(input.player))
    },

    /** A friend's play. Once per player; a second try changes nothing and says so. */
    async play(input: { code: unknown; player: unknown; name?: unknown; picks: unknown; ms: unknown }): Promise<DuelView> {
      const player = key(input.player)
      const d = await find(input.code)
      const picks = cleanPicks(d.seed, input.picks)
      if (!picks) throw new AppError('invalid_input')
      if (await store.countPlays(d.id) >= MAX_PLAYERS) throw new AppError('game_closed')
      const fresh = await store.insertPlay(d.id, { player, name: duelName(input.name), picks, score: scoreOf(d.seed, picks), ms: cleanMs(input.ms), at: now() })
      if (!fresh) throw new AppError('duplicate')
      return view(d.code, player)
    },

    /** What a card may show: the ranked plays, names and scores (the card's link is only given to those who played). */
    async card(code: unknown): Promise<{ plays: DuelView['plays'] } | null> {
      try {
        const d = await find(code)
        const rows = await store.plays(d.id)
        return { plays: rankPlays(rows.map((p) => ({ name: p.name, score: p.score, ms: p.ms, at: p.at, host: p.player === d.host }))) }
      } catch { return null }
    },

    sweep: () => store.deleteBefore(now() - KEEP_DAYS * DAY),
  }
}
export type Duels = ReturnType<typeof createDuels>
