/* «چیستان تاریخ» on the server: which figure each day is, its clues, and the judging of guesses.
 * Answers are featured kings with at least four dated, sourced map events; clues are those events (the name hidden)
 * and facts from the site's own ruler list (century, dynasty, reign). Nothing is written for the game. */
import { featuredKings } from '../../data/featured'
import type { FeaturedKing, FeaturedSource } from '../../data/featured/types'
import { dynasties } from '../../data/dynasties'
import type { Dynasty, Ruler } from '../../data/types'
import { pickIndex } from '../../lib/daily/pick'
import { range } from '../../lib/format'
import { puzzleNumber, type Clue, type Feedback, type Puzzle, type Reveal } from '../../lib/chistan/game'

interface Figure { king: FeaturedKing; ruler: Ruler; dynasty: Dynasty }

const rulerIndex = new Map<string, { ruler: Ruler; dynasty: Dynasty }>()
for (const d of dynasties) for (const r of d.rulers) rulerIndex.set(r.id, { ruler: r, dynasty: d })

const eventsOf = (k: FeaturedKing) => [...k.events, ...(k.campaign?.events ?? [])]

/** The pool of answers, in a fixed order. */
export const FIGURES: Figure[] = Object.values(featuredKings)
  .filter((k) => eventsOf(k).filter((e) => e.sources.length).length >= 4 && rulerIndex.has(k.slug))
  .map((k) => ({ king: k, ...rulerIndex.get(k.slug)! }))
  .sort((a, b) => a.ruler.start - b.ruler.start || a.king.slug.localeCompare(b.king.slug))

/** The figure of puzzle `n`: a fresh shuffle of the pool every cycle, so no figure repeats within a cycle. */
export function figureFor(n: number): Figure {
  const len = FIGURES.length
  const cycle = Math.floor((n - 1) / len), pos = ((n - 1) % len + len) % len
  const order = FIGURES.map((_, i) => i)
  for (let i = len - 1; i > 0; i--) { const j = pickIndex(i + 1, cycle * 1000 + i, 'chistan-shuffle'); [order[i], order[j]] = [order[j], order[i]] }
  return FIGURES[order[pos]]
}

const STOP = new Set(['شاه', 'بزرگ', 'یکم', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم', 'اول', 'کبیر', 'خان', 'سلطان', 'پادشاه', 'و', 'دوازدهم'])
function hider(f: Figure): (s: string) => string {
  const words = new Set<string>()
  for (const n of [f.king.name.fa, f.ruler.name]) {
    words.add(n.trim())
    for (const w of n.split(/[\s()«»،]+/)) if (w.length >= 3 && !STOP.has(w)) words.add(w)
  }
  const terms = [...words].sort((a, b) => b.length - a.length).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const re = new RegExp(`(?<![\\p{L}])(?:${terms.join('|')})(?![\\p{L}])`, 'gu')
  return (s) => s.replace(re, '…')
}

const ORD = ['', 'یکم', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم', 'هشتم', 'نهم', 'دهم', 'یازدهم', 'دوازدهم', 'سیزدهم', 'چهاردهم', 'پانزدهم', 'شانزدهم', 'هفدهم', 'هجدهم', 'نوزدهم', 'بیستم', 'بیست‌ویکم', 'بیست‌ودوم', 'بیست‌وسوم', 'بیست‌وچهارم', 'بیست‌وپنجم', 'بیست‌وششم', 'بیست‌وهفتم', 'بیست‌وهشتم', 'بیست‌ونهم', 'سی‌ام']
export function centuryOf(y: number): string {
  const c = y < 0 ? Math.floor((-y - 1) / 100) + 1 : Math.floor((y - 1) / 100) + 1
  return `سدهٔ ${ORD[c] ?? c} ${y < 0 ? 'پیش از میلاد' : 'میلادی'}`
}

const SITE_DATA = [{ title: 'فهرست فرمانروایان این سایت (هر دودمان با منابع خود در صفحهٔ دودمان)', url: '/kings' }]
const clip = (s: string, n = 260) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(' ', n))}…`)

export function buildPuzzle(date: string): Puzzle {
  const number = puzzleNumber(date)
  const f = figureFor(number)
  const hide = hider(f)
  const bySrc = new Map<string, FeaturedSource>(f.king.sources.map((s) => [s.id, s]))
  const evs = eventsOf(f.king).filter((e) => e.sources.length)
  const mid = Math.floor(evs.length / 2)
  const picks = [evs[mid], evs[Math.min(evs.length - 1, mid + Math.max(1, Math.floor(evs.length / 4)))], evs[0]]
  const eventClue = (e: (typeof evs)[number]): Clue => ({
    kind: 'event',
    label: e.when.fa,
    text: hide(`${e.title.fa}. ${clip(e.body.fa)}`),
    sources: e.sources.map((id) => bySrc.get(id)).filter((s): s is FeaturedSource => !!s).slice(0, 3).map((s) => ({ title: [s.author, s.title].filter(Boolean).join('، '), url: s.url })),
  })
  const first = [...f.ruler.name.replace(/^(?:شاه|سلطان)\s+/, '')][0]
  const clues: Clue[] = [
    eventClue(picks[0]),
    eventClue(picks[1]),
    { kind: 'century', label: 'زمانه', text: `فرمانروایی‌اش در ${centuryOf(f.ruler.start)} آغاز شد.`, sources: SITE_DATA },
    eventClue(picks[2]),
    { kind: 'dynasty', label: 'دودمان', text: `از فرمانروایان ${f.dynasty.name} بود.`, sources: [{ title: `صفحهٔ ${f.dynasty.name} در همین سایت`, url: `/dynasty/${f.dynasty.slug}` }] },
    { kind: 'reign', label: 'آخرین سرنخ', text: `سال‌های فرمانروایی: ${range(f.ruler.start, f.ruler.end)}؛ نامش با «${first}» آغاز می‌شود.`, sources: SITE_DATA },
  ]
  return { date, number, clues }
}

export function judge(date: string, guessId: string): Feedback | null {
  const answer = figureFor(puzzleNumber(date))
  const g = rulerIndex.get(guessId)
  if (!g) return null
  const correct = g.ruler.id === answer.ruler.id
  const direction = correct || answer.ruler.start === g.ruler.start ? 'same' : answer.ruler.start > g.ruler.start ? 'later' : 'earlier'
  return { id: g.ruler.id, name: g.ruler.name, correct, sameDynasty: g.dynasty.slug === answer.dynasty.slug, direction }
}

export function reveal(date: string): Reveal {
  const f = figureFor(puzzleNumber(date))
  return { id: f.ruler.id, name: f.king.name.fa, reign: range(f.ruler.start, f.ruler.end), dynasty: f.dynasty.name, href: `/king/${f.ruler.id}` }
}

/** Every ruler a reader may guess: id, name and dynasty, in time order. */
export const guessable = () => [...rulerIndex.values()].map(({ ruler, dynasty }) => ({ id: ruler.id, name: ruler.name, dynasty: dynasty.name, start: ruler.start }))
  .sort((a, b) => a.start - b.start)
