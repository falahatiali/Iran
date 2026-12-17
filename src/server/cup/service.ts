/* «جام جمعه» on the server. The rules that keep it fair live here:
 *  - the seed of a week's questions is drawn when the first player comes in, so nobody can know the questions
 *    before the doors open; a player gets the questions without their answers;
 *  - the clock is the server's: a play's time runs from the moment the player came in to the moment the answers
 *    arrive, whatever the phone says; answers are taken until a few seconds after the doors close;
 *  - the server counts the answers; one play per browser key and week;
 *  - the board is closed to those who have not finished until the cup is over.
 * Cups are kept for a year. */
import { AppError } from '../comments/errors'
import {
  CUP_BOARD, CUP_GRACE_MS, CUP_PUB, CUP_QUESTIONS, CUP_SECONDS_PER, cupClock, cupEnd, cupName, cupPicks, cupQuestions, cupScore, cupStart, openQuestion,
  type CupBoard, type CupQuestion, type CupResult, type CupRow, type CupState,
} from '../../lib/cup/model'
import { CODE_ALPHABET } from '../../lib/duel/model'
import { PLAYER_KEY } from '../../lib/share/player'
import type { CupPlayRow, CupStore } from './store'

export const KEEP_WEEKS = 53
/** the longest a play can take: every question to its last second */
const FULL_MS = CUP_QUESTIONS * CUP_SECONDS_PER * 1000

export interface CupDeps { store: CupStore; now?: () => number; chance?: () => number }

export function createCup({ store, now = Date.now, chance = Math.random }: CupDeps) {
  const key = (player: unknown): string => {
    if (typeof player !== 'string' || !PLAYER_KEY.test(player)) throw new AppError('invalid_input')
    return player
  }
  const newPub = () => Array.from({ length: 10 }, () => CODE_ALPHABET[Math.floor(chance() * CODE_ALPHABET.length)]).join('')
  const row = async (p: CupPlayRow, mine: boolean): Promise<CupRow> => ({ rank: await store.rankOf(p), name: p.name, score: p.score ?? 0, ms: p.ms ?? 0, pub: p.pub, ...(mine ? { mine: true } : {}) })

  async function board(week: string, player: string | null, final: boolean, limit = CUP_BOARD): Promise<CupBoard> {
    const [top, players] = await Promise.all([store.top(week, limit), store.finished(week)])
    const me = player ? await store.play(week, player) : null
    return {
      week, players, final,
      top: top.map((p, i) => ({ rank: i + 1, name: p.name, score: p.score ?? 0, ms: p.ms ?? 0, pub: p.pub, ...(me && p.player === me.player ? { mine: true } : {}) })),
      mine: me?.doneAt ? await row(me, true) : null,
    }
  }
  async function result(p: CupPlayRow, final: boolean): Promise<CupResult> {
    const seed = (await store.knownSeed(p.week))!
    const qs = cupQuestions(seed)
    return { week: p.week, row: await row(p, true), players: await store.finished(p.week), picks: p.picks ?? [], questions: qs.map(openQuestion), answers: qs.map((q) => ({ answer: q.answer, fact: q.fact, href: q.href })), final }
  }

  return {
    /** Where the cup stands for this reader. */
    async state(input: { player: unknown }): Promise<CupState> {
      const player = key(input.player)
      const t = now()
      const clock = cupClock(t)
      const mine = clock.live ? await store.play(clock.live.week, player) : null
      return {
        now: t, clock,
        playing: clock.live ? await store.entered(clock.live.week) : 0,
        mine: mine ? { startedAt: mine.startedAt, done: mine.doneAt != null } : null,
        last: clock.last ? await board(clock.last.week, player, true, 3) : null,
      }
    },

    /** Come in: the ten questions, without answers. Coming in again gives the same questions and the same clock. */
    async enter(input: { player: unknown; name?: unknown }): Promise<{ week: string; questions: CupQuestion[]; startedAt: number; now: number; end: number }> {
      const player = key(input.player)
      const t = now()
      const live = cupClock(t).live
      if (!live) throw new AppError('game_closed')
      const seed = await store.seedOf(live.week, 1 + Math.floor(chance() * 0x7ffffffe), t)
      let play = await store.play(live.week, player)
      if (play?.doneAt != null) throw new AppError('duplicate')
      for (let i = 0; !play && i < 6; i++) {
        await store.begin({ week: live.week, player, pub: newPub(), name: cupName(input.name), now: t })
        play = await store.play(live.week, player)
      }
      if (!play) throw new AppError('too_many_requests')
      return { week: live.week, questions: cupQuestions(seed).map(openQuestion), startedAt: play.startedAt, now: t, end: live.end }
    },

    /** Hand in the answers. Taken once, and only until just after the doors close. */
    async answer(input: { player: unknown; week: unknown; picks: unknown }): Promise<CupResult> {
      const player = key(input.player)
      const week = String(input.week)
      const start = cupStart(week)
      const t = now()
      if (start == null || t < start) throw new AppError('not_found')
      const play = await store.play(week, player)
      if (!play) throw new AppError('not_found')
      if (play.doneAt != null) throw new AppError('duplicate')
      if (t > cupEnd(start) + CUP_GRACE_MS) throw new AppError('game_closed')
      const qs = cupQuestions((await store.knownSeed(week))!)
      const picks = cupPicks(qs, input.picks)
      if (!picks) throw new AppError('invalid_input')
      const ms = Math.max(0, Math.min(FULL_MS, t - play.startedAt))
      if (!(await store.finish({ week, player, picks, score: cupScore(qs, picks), ms, now: t }))) throw new AppError('duplicate')
      return result((await store.play(week, player))!, t >= cupEnd(start))
    },

    /** A finished play again (after a reload): the reader's own, by key. */
    async mine(input: { player: unknown; week: unknown }): Promise<CupResult | null> {
      const player = key(input.player)
      const week = String(input.week)
      const start = cupStart(week)
      if (start == null) return null
      const play = await store.play(week, player)
      return play?.doneAt != null ? result(play, now() >= cupEnd(start)) : null
    },

    /** The board of a week. While the cup is open it is shown only to those who have finished. */
    async board(input: { week: unknown; player?: unknown }): Promise<CupBoard | null> {
      const week = String(input.week)
      const start = cupStart(week)
      const t = now()
      if (start == null || t < start) return null
      const player = typeof input.player === 'string' && PLAYER_KEY.test(input.player) ? input.player : null
      const final = t >= cupEnd(start)
      if (!final && !(player && (await store.play(week, player))?.doneAt != null)) return { week, players: await store.finished(week), top: [], mine: null, final: false }
      return board(week, player, final)
    },

    /** The questions of a closed cup with their answers, for practice. Null while it is open or before it. */
    async practice(input: { week: unknown }): Promise<{ week: string; questions: CupQuestion[]; answers: CupResult['answers'] } | null> {
      const week = String(input.week)
      const start = cupStart(week)
      if (start == null || now() < cupEnd(start)) return null
      const seed = await store.knownSeed(week)
      if (seed == null) return null
      const qs = cupQuestions(seed)
      return { week, questions: qs.map(openQuestion), answers: qs.map((q) => ({ answer: q.answer, fact: q.fact, href: q.href })) }
    },

    /** What a card may show: one finished play by its public name. */
    async card(week: unknown, pub: unknown): Promise<{ week: string; row: CupRow; players: number; final: boolean } | null> {
      const w = String(week)
      const start = cupStart(w)
      if (start == null || typeof pub !== 'string' || !CUP_PUB.test(pub)) return null
      const p = await store.byPub(w, pub)
      if (!p || p.doneAt == null) return null
      return { week: w, row: await row(p, false), players: await store.finished(w), final: now() >= cupEnd(start) }
    },

    sweep: () => store.deleteBefore(new Date(now() - KEEP_WEEKS * 7 * 86_400_000).toISOString().slice(0, 10)),
  }
}
export type Cup = ReturnType<typeof createCup>
