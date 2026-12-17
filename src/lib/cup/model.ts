/* «جام جمعه»: a live quiz every Friday at 21:00 in Tehran, open for ten minutes. Everyone gets the same ten
 * questions; more right answers win, and between equals the faster. This file is the clock of the cup, its
 * questions, and the shapes server and screens share. Pure. The questions are the duel's (lib/duel/questions.ts):
 * read from the site's own data, never written by hand. */
import { cleanName } from '../birthday/cardName'
import { JALALI_MONTHS, toJalali } from '../daily/calendar'
import { duelQuestions, type DuelQuestion } from '../duel/questions'

export const CUP_HOUR = 21
export const CUP_MINUTES = 10
export const CUP_QUESTIONS = 10
/** seconds a player has for each question */
export const CUP_SECONDS_PER = 20
/** a play may arrive this long after the doors close (a slow network at the last second) */
export const CUP_GRACE_MS = 15_000
export const CUP_BOARD = 50

const DAY = 86_400_000
/** Tehran is UTC+3:30 all year (no daylight saving since 1401) */
const TEHRAN = 3.5 * 3600_000
const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })

export const CUP_WEEK = /^\d{4}-\d{2}-\d{2}$/
/** the first cup: Friday 27 Azar 1405 */
export const CUP_FIRST = '2026-12-18'

/** When the cup of a week opens (epoch ms), or null when the week is not a Friday on or after the first cup. */
export function cupStart(week: string): number | null {
  if (!CUP_WEEK.test(week) || week < CUP_FIRST) return null
  const [y, m, d] = week.split('-').map(Number)
  const midnightUtc = Date.UTC(y, m - 1, d)
  const t = new Date(midnightUtc)
  if (t.getUTCMonth() !== m - 1 || t.getUTCDay() !== 5) return null
  return midnightUtc + CUP_HOUR * 3600_000 - TEHRAN
}
export const cupEnd = (start: number) => start + CUP_MINUTES * 60_000

const weekOf = (start: number) => new Date(start + TEHRAN).toISOString().slice(0, 10)

export interface CupClock {
  /** the cup that is open now, if one is */
  live: { week: string; start: number; end: number } | null
  /** the next one to open */
  next: { week: string; start: number }
  /** the last one that has closed, once there is one */
  last: { week: string; start: number; end: number } | null
}
/** Where a moment stands among the cups. */
export function cupClock(now: number): CupClock {
  const first = cupStart(CUP_FIRST)!
  // the Friday 21:00 (Tehran) at or before now
  const local = now + TEHRAN
  const dayStart = Math.floor(local / DAY) * DAY
  const back = (new Date(dayStart).getUTCDay() - 5 + 7) % 7
  let start = dayStart - back * DAY + CUP_HOUR * 3600_000 - TEHRAN
  if (start > now) start -= 7 * DAY
  const cup = (s: number) => ({ week: weekOf(s), start: s, end: cupEnd(s) })
  if (start < first) return { live: null, next: { week: CUP_FIRST, start: first }, last: null }
  const live = now < cupEnd(start) ? cup(start) : null
  const lastStart = live ? start - 7 * DAY : start
  return { live, next: { week: weekOf(start + 7 * DAY), start: start + 7 * DAY }, last: lastStart >= first ? cup(lastStart) : null }
}

/** «جمعه ۲۷ آذر ۱۴۰۵» */
export function cupDateLabel(week: string): string {
  const [y, m, d] = week.split('-').map(Number)
  const j = toJalali({ y, m, d })
  return `جمعه ${fa(j.d)} ${JALALI_MONTHS[j.m - 1]} ${fa(j.y)}`
}

/** The ten questions of a cup: two rounds of the duel's five kinds, no question twice. */
export function cupQuestions(seed: number): DuelQuestion[] {
  const out: DuelQuestion[] = []
  for (let round = 0; out.length < CUP_QUESTIONS && round < 40; round++) {
    for (const q of duelQuestions(((seed + round * 0x9e3779b1) >>> 0) % 0x7fffffff + 1)) {
      if (out.length < CUP_QUESTIONS && !out.some((x) => x.q === q.q)) out.push(q)
    }
  }
  return out
}
/** a question as a player sees it while the cup is open: no answer in it */
export interface CupQuestion { kind: DuelQuestion['kind']; q: string; options: string[] }
export const openQuestion = (q: DuelQuestion): CupQuestion => ({ kind: q.kind, q: q.q, options: q.options })
export interface CupAnswer { answer: number; fact: string; href: string }

export const cupPicks = (questions: readonly { options: readonly string[] }[], raw: unknown): number[] | null =>
  Array.isArray(raw) && raw.length === questions.length ? raw.map((p, i) => (Number.isInteger(p) && p >= 0 && p < questions[i].options.length ? (p as number) : -1)) : null
export const cupScore = (questions: readonly DuelQuestion[], picks: readonly number[]) => questions.reduce((n, q, i) => n + (picks[i] === q.answer ? 1 : 0), 0)
export const cupName = (v: unknown) => cleanName(v)

export type Medal = 'gold' | 'silver' | 'bronze' | 'played'
export const medalOf = (rank: number): Medal => (rank === 1 ? 'gold' : rank === 2 ? 'silver' : rank === 3 ? 'bronze' : 'played')
export const MEDAL_NAME: Record<Medal, string> = { gold: 'مدال طلا', silver: 'مدال نقره', bronze: 'مدال برنز', played: 'نشان شرکت' }

export interface CupRow { rank: number; name: string | null; score: number; ms: number; pub: string; mine?: boolean }
export interface CupResult { week: string; row: CupRow; players: number; picks: number[]; answers: CupAnswer[]; questions: CupQuestion[]; final: boolean }
export interface CupBoard { week: string; players: number; top: CupRow[]; mine: CupRow | null; final: boolean }
export interface CupState {
  /** the server's clock, so a wrong clock on the phone does not open or close the cup early */
  now: number
  clock: CupClock
  /** players in the open cup so far */
  playing: number
  /** the reader in the open cup: not in, in the middle, or done */
  mine: { startedAt: number; done: boolean } | null
  /** the board of the last closed cup (its top three), for the waiting room */
  last: CupBoard | null
}
export const rowLabel = (r: Pick<CupRow, 'name' | 'rank'>) => r.name ?? `بازیکن ${fa(r.rank)}`
export const secondsFa = (ms: number) => fa(Math.round(ms / 100) / 10)

export const CUP_SIZES = {
  story: { w: 1080, h: 1920, label: 'استوری' },
  post: { w: 1080, h: 1350, label: 'پست' },
  square: { w: 1080, h: 1080, label: 'مربع' },
  wide: { w: 1200, h: 630, label: 'پیوند' },
} as const
export type CupSize = keyof typeof CUP_SIZES
export const isCupSize = (s: string): s is CupSize => s in CUP_SIZES
export const CUP_PUB = /^[a-z2-9]{10}$/
export const cupWeekPath = (week: string, pub?: string) => `/cup/${week}${pub ? `?p=${pub}` : ''}`
/** `v` (the rank) only keeps a fresh picture from an old cache */
export const cupImagePath = (week: string, pub: string, size: CupSize, v: number) => `/card/cup/${week}/${pub}/${size}?v=${v}`
export const cupFileName = (week: string, size: CupSize) => `iiraan-cup-${week}-${size}.png`
export function cupText(r: CupResult | { week: string; row: CupRow; players: number; final: boolean }): string {
  const place = r.final ? (r.row.rank <= 3 ? `${MEDAL_NAME[medalOf(r.row.rank)]} گرفتم` : `نفر ${fa(r.row.rank)} از ${fa(r.players)} شدم`) : `فعلاً نفر ${fa(r.row.rank)} هستم`
  return `جام جمعهٔ تاریخ ایران (${cupDateLabel(r.week)}): ${fa(r.row.score)} از ${fa(CUP_QUESTIONS)} و ${place}. جمعهٔ بعد ساعت ۲۱ تو هم بیا:`
}

/** A calendar file for the cup: every Friday 21:00 Tehran, ten minutes (RFC 5545). */
export function cupCalendar(nextStart: number): string {
  const z = (t: number) => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//iiraan.com//cup//FA', 'BEGIN:VEVENT', 'UID:friday-cup@iiraan.com', `DTSTAMP:${z(nextStart)}`, `DTSTART:${z(nextStart)}`, `DTEND:${z(cupEnd(nextStart))}`,
    'RRULE:FREQ=WEEKLY', 'SUMMARY:جام جمعهٔ تاریخ ایران', 'DESCRIPTION:ده پرسش\\, ده دقیقه. https://iiraan.com/cup', 'URL:https://iiraan.com/cup',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:جام جمعه ده دقیقهٔ دیگر شروع می‌شود', 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
}
export const CUP_NAME_STORE = 'ih.duel.name'
