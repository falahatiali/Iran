/* «دوئل دوستان»: what a duel is, how a game is scored and how players are ranked. A duel is a code and a seed: the
 * seed gives the five questions (questions.ts), so everyone who opens the link answers the same five in the same
 * sixty seconds. More right answers win; between equals, the faster. Pure; the server keeps the plays. */
import { cleanName } from '../birthday/cardName'
import { DUEL_QUESTIONS, DUEL_SECONDS, duelQuestions } from './questions'

export const DUEL_CODE = /^[a-z2-9]{7}$/
/** letters that cannot be mistaken for one another */
export const CODE_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'
export const PLAYER_KEY = /^[A-Za-z0-9_-]{16,40}$/
export const MAX_PLAYERS = 60

/** a pick per question: the option's index, or -1 when time ran out */
export type Picks = readonly number[]
export const cleanPicks = (seed: number, raw: unknown): number[] | null => {
  if (!Array.isArray(raw) || raw.length !== DUEL_QUESTIONS) return null
  const qs = duelQuestions(seed)
  const out = raw.map((p, i) => (Number.isInteger(p) && p >= 0 && p < qs[i].options.length ? (p as number) : -1))
  return out
}
export const scoreOf = (seed: number, picks: Picks): number => duelQuestions(seed).reduce((n, q, i) => n + (picks[i] === q.answer ? 1 : 0), 0)
export const cleanMs = (ms: unknown): number => Math.max(0, Math.min(DUEL_SECONDS * 1000, Math.round(Number(ms) || 0)))

export interface DuelPlay { name: string | null; score: number; ms: number; at: number; mine?: boolean; host?: boolean }
/** best first: more right answers, then less time, then who played first */
export const rankPlays = <T extends DuelPlay>(plays: readonly T[]): T[] => [...plays].sort((a, b) => b.score - a.score || a.ms - b.ms || a.at - b.at)

export interface DuelView {
  code: string
  seed: number
  /** who made the duel */
  host: string | null
  /** every play, best first; scores are hidden (empty list) from a reader who has not played yet */
  plays: DuelPlay[]
  players: number
  played: boolean
  /** the reader's own picks, once they have played */
  picks: number[] | null
}

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
export const secondsFa = (ms: number) => fa(Math.round(ms / 100) / 10)
export const duelName = (v: unknown) => cleanName(v)
export const playerLabel = (p: DuelPlay, i: number) => p.name ?? `بازیکن ${fa(i + 1)}`

/* ---------- links ---------- */
export const DUEL_SIZES = {
  story: { w: 1080, h: 1920, label: 'استوری' },
  post: { w: 1080, h: 1350, label: 'پست' },
  square: { w: 1080, h: 1080, label: 'چهارگوش' },
  wide: { w: 1200, h: 630, label: 'افقی' },
} as const
export type DuelSize = keyof typeof DUEL_SIZES
export const isDuelSize = (s: unknown): s is DuelSize => typeof s === 'string' && Object.hasOwn(DUEL_SIZES, s)
export const duelPagePath = (code: string) => `/duel/${code}`
/** the card of a duel as it stands; `v` (the number of players) only keeps a fresh picture from an old cache */
export const duelImagePath = (code: string, size: DuelSize, players: number) => `/card/duel/${code}/${size}?v=${players}`
export const duelFileName = (code: string, size: DuelSize) => `iiraan-duel-${code}-${size}.png`
export function duelText(me: DuelPlay | null, host: string | null): string {
  if (me) return `من در دوئل تاریخ ایران ${fa(me.score)} از ${fa(DUEL_QUESTIONS)} گرفتم، در ${secondsFa(me.ms)} ثانیه. می‌توانی مرا ببری؟ همان پنج پرسش، شصت ثانیه.`
  return `${host ?? 'دوستت'} تو را به دوئل تاریخ ایران دعوت کرده: پنج پرسش، شصت ثانیه.`
}

export const DUEL_PLAYER_STORE = 'ih.duel.player'
export const DUEL_NAME_STORE = 'ih.duel.name'
