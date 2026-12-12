/* The picture card of a finished game: what it says, apart from how it is drawn. Like the text result it never
 * names the answer or any guess, so it can be posted without spoiling the day's riddle. Pure. */
import { dualLabel, parseIso } from '../daily/calendar'
import { candlesLeft, MAX_GUESSES, puzzleNumber, rankOf, scoreOf, type DayResult } from './game'

const FA = '۰۱۲۳۴۵۶۷۸۹'
const faN = (v: number | string) => String(v).replace(/\d/g, (x) => FA[+x])

export type CardTile = { kind: 'right' | 'close' | 'wrong'; arrow: 'later' | 'earlier' | 'same' | null }
export interface CardModel {
  title: string
  number: string
  day: string
  won: boolean
  /** the headline: «۳ از ۶» or «ناگشوده» */
  score: string
  scoreNote: string
  tiles: CardTile[]
  candles: number
  /** absent on a lost game */
  rank: string | null
  points: string | null
  /** absent under two days */
  streak: string | null
  invite: string
  site: string
  fileName: string
}

export function cardModel(date: string, r: DayResult, streak: number, site = 'iiraan.com/chistan'): CardModel {
  const n = puzzleNumber(date)
  const d = parseIso(date)
  return {
    title: 'چیستان تاریخ',
    number: `شمارهٔ ${faN(n)}`,
    day: d ? dualLabel(d).jalali : '',
    won: r.won,
    score: r.won ? `${faN(r.guesses.length)} از ${faN(MAX_GUESSES)}` : 'ناگشوده',
    scoreNote: r.won ? (r.guesses.length === 1 ? 'با نخستین حدس' : `با ${faN(r.guesses.length)} حدس`) : `پس از ${faN(MAX_GUESSES)} حدس`,
    tiles: r.guesses.slice(0, MAX_GUESSES).map((f) => ({ kind: f.correct ? 'right' : f.sameDynasty ? 'close' : 'wrong', arrow: f.correct ? null : f.direction })),
    candles: candlesLeft(r),
    rank: rankOf(r),
    points: r.won ? faN(scoreOf(r, streak).total) : null,
    streak: r.won && streak > 1 ? `${faN(streak)} روز پیاپی` : null,
    invite: 'هر روز یک چهرهٔ پنهان از تاریخ ایران. شما هم بیازمایید.',
    site,
    fileName: `chistan-${n}.png`,
  }
}
