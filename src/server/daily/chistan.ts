/* «چیستان تاریخ» on the server: which figure each day is, its clues, and the judging of guesses.
 * Answers are featured kings with at least four dated, sourced map events; clues are those events (the name hidden)
 * and facts from the site's own ruler list (century, dynasty, reign). No fact is written for the game: the only
 * words added are the riddle's voice (`lead`), a first-person frame that asserts nothing about the past. */
import { featuredKings } from '../../data/featured'
import type { FeaturedKing, FeaturedSource } from '../../data/featured/types'
import { dynasties } from '../../data/dynasties'
import type { Dynasty, Ruler } from '../../data/types'
import { pickIndex } from '../../lib/daily/pick'
import { range } from '../../lib/format'
import type { Guessable } from '../../lib/chistan/pick'
import { HIDDEN, puzzleNumber, type Clue, type Feedback, type Puzzle, type Reveal, type RevealPhoto } from '../../lib/chistan/game'

interface Figure { king: FeaturedKing; ruler: Ruler; dynasty: Dynasty }

const rulerIndex = new Map<string, { ruler: Ruler; dynasty: Dynasty }>()
for (const d of dynasties) for (const r of d.rulers) rulerIndex.set(r.id, { ruler: r, dynasty: d })

const eventsOf = (k: FeaturedKing) => [...k.events, ...(k.campaign?.events ?? [])]

/** Events a dossier keeps on its map that are about someone else (the claimants grouped on Azarmidokht's page):
 * they count for the pool, but as a clue they would point at the wrong person. `slug:event id`. */
const NOT_ABOUT = new Set(['azarmidokht:kisra', 'azarmidokht:fayruz', 'azarmidokht:farrukhzadh', 'azarmidokht:hormizd'])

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
  return (s) => s.replace(re, HIDDEN)
}

const ORD = ['', 'یکم', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم', 'هشتم', 'نهم', 'دهم', 'یازدهم', 'دوازدهم', 'سیزدهم', 'چهاردهم', 'پانزدهم', 'شانزدهم', 'هفدهم', 'هجدهم', 'نوزدهم', 'بیستم', 'بیست‌ویکم', 'بیست‌ودوم', 'بیست‌وسوم', 'بیست‌وچهارم', 'بیست‌وپنجم', 'بیست‌وششم', 'بیست‌وهفتم', 'بیست‌وهشتم', 'بیست‌ونهم', 'سی‌ام']
export function centuryOf(y: number): string {
  const c = y < 0 ? Math.floor((-y - 1) / 100) + 1 : Math.floor((y - 1) / 100) + 1
  return `سدهٔ ${ORD[c] ?? c} ${y < 0 ? 'پیش از میلاد' : 'میلادی'}`
}

const SITE_DATA = [{ title: 'فهرست فرمانروایان این سایت (هر دودمان با منابع خود در صفحهٔ دودمان)', url: '/kings' }]
const clip = (s: string, n = 260) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(' ', n))}…`)

/** The riddle's voice for each of the six clues, from the hardest to the easiest; a puzzle uses one variant of each. */
export const LEADS: readonly (readonly string[])[] = [
  [
    'نامم را از این روایت زدوده‌اند، اما ردّ پایم هنوز در آن پیداست.',
    'در این گزارش کهن، جای نامم خالی است. بقیه‌اش را خودتان بخوانید.',
    'من کیستم؟ نخستین نشانه را از دل روایت‌ها برایتان آورده‌ام.',
  ],
  [
    'هنوز مرا نشناخته‌اید؟ ورقی دیگر از کارنامه‌ام را بخوانید.',
    'نشانی دیگر از روزگارم، از همان منابعی که مرا به یاد دارند.',
    'پرده کمی کنار می‌رود. این هم از روزهای من.',
  ],
  [
    'بگذارید از زمانه‌ام بگویم.',
    'زمان، رازم را آهسته فاش می‌کند.',
    'شاید روزگارم راه را نشانتان بدهد.',
  ],
  [
    'به آغاز راهم برگردیم.',
    'این از نخستین ردّپاهای من در تاریخ است.',
    'از روزهای آغازین، این گزارش مانده است.',
  ],
  [
    'دیگر تبارم را پنهان نمی‌کنم.',
    'اکنون خاندانم را می‌گویم.',
    'نام دودمانم شاید همه چیز را لو بدهد.',
  ],
  [
    'واپسین شمع روشن است. آخرین رازم را می‌گویم.',
    'دیگر چیزی پنهان نمانده، جز نامم.',
    'این آخرین سرنخ است. اگر اکنون نشناسید، شب فرا می‌رسد.',
  ],
]
export const leadFor = (clue: number, puzzle: number) => LEADS[clue][((puzzle - 1) % LEADS[clue].length + LEADS[clue].length) % LEADS[clue].length]
/** The first clue's two leads that say a name was taken out of the text; true only when one was. */
const SAYS_HIDDEN = new Set(LEADS[0].slice(0, 2))
const NEUTRAL_LEAD = LEADS[0][2]

/** Three different events: two from the heart of the reign (hard), and the earliest (easier), in that order. */
export function pickEvents<T>(evs: T[]): [T, T, T] {
  const mid = Math.floor(evs.length / 2)
  const order = [mid, mid + Math.max(1, Math.floor(evs.length / 4)), evs.length - 1, mid - 1, 1].filter((i) => i > 0 && i < evs.length)
  const hard = [...new Set(order)].slice(0, 2)
  return [evs[hard[0]], evs[hard[1]], evs[0]]
}

export function buildPuzzle(date: string): Puzzle {
  const number = puzzleNumber(date)
  const f = figureFor(number)
  const hide = hider(f)
  const bySrc = new Map<string, FeaturedSource>(f.king.sources.map((s) => [s.id, s]))
  const evs = eventsOf(f.king).filter((e) => e.sources.length && !NOT_ABOUT.has(`${f.king.slug}:${e.id}`)).sort((a, b) => a.year - b.year)
  const picks = pickEvents(evs)
  const eventClue = (e: (typeof evs)[number]): Omit<Clue, 'lead'> => ({
    kind: 'event',
    label: e.when.fa,
    text: hide(`${e.title.fa}. ${clip(e.body.fa)}`),
    sources: e.sources.map((id) => bySrc.get(id)).filter((s): s is FeaturedSource => !!s).slice(0, 3).map((s) => ({ title: [s.author, s.title].filter(Boolean).join('، '), url: s.url })),
  })
  const first = [...f.ruler.name.replace(/^(?:شاه|سلطان)\s+/, '')][0]
  const clues: Omit<Clue, 'lead'>[] = [
    eventClue(picks[0]),
    eventClue(picks[1]),
    { kind: 'century', label: 'زمانه', text: `روزگار فرمانروایی‌ام در ${centuryOf(f.ruler.start)} آغاز شد.`, sources: SITE_DATA },
    eventClue(picks[2]),
    { kind: 'dynasty', label: 'تبار', text: `من از فرمانروایان ${f.dynasty.name} بودم.`, sources: [{ title: `صفحهٔ ${f.dynasty.name} در همین سایت`, url: `/dynasty/${f.dynasty.slug}` }] },
    { kind: 'reign', label: 'واپسین راز', text: `سال‌های فرمانروایی‌ام: ${range(f.ruler.start, f.ruler.end)}؛ و نامم با «${first}» آغاز می‌شود.`, sources: SITE_DATA },
  ]
  return { date, number, clues: clues.map((c, i) => {
    const lead = leadFor(i, number)
    return { ...c, lead: SAYS_HIDDEN.has(lead) && !c.text.includes(HIDDEN) ? NEUTRAL_LEAD : lead }
  }) }
}

export function judge(date: string, guessId: string): Feedback | null {
  const answer = figureFor(puzzleNumber(date))
  const g = rulerIndex.get(guessId)
  if (!g) return null
  const correct = g.ruler.id === answer.ruler.id
  const direction = correct || answer.ruler.start === g.ruler.start ? 'same' : answer.ruler.start > g.ruler.start ? 'later' : 'earlier'
  return { id: g.ruler.id, name: g.ruler.name, correct, sameDynasty: g.dynasty.slug === answer.dynasty.slug, direction, gap: Math.abs(answer.ruler.start - g.ruler.start) }
}

/** The dossier's portrait, or else its first picture: shown only once the game is over, so it cannot give the answer away. */
export function photoOf(k: FeaturedKing): RevealPhoto | undefined {
  const p = k.photos?.find((x) => x.id === k.hero) ?? k.photos?.[0]
  return p && { src: p.src, page: p.page, author: p.author, license: p.license, licenseUrl: p.licenseUrl, caption: p.caption.fa }
}

export function reveal(date: string): Reveal {
  const f = figureFor(puzzleNumber(date))
  return { id: f.ruler.id, name: f.king.name.fa, reign: range(f.ruler.start, f.ruler.end), dynasty: f.dynasty.name, href: `/king/${f.ruler.id}`, dynastyHref: `/dynasty/${f.dynasty.slug}`, about: f.ruler.description || undefined, photo: photoOf(f.king) }
}

/** Every ruler a reader may guess: id, name and dynasty, in time order. A ruler the dossiers head with another name
 * (the revealed answer shows that one) is found by it too. */
export const guessable = (): Guessable[] => [...rulerIndex.values()]
  .map(({ ruler, dynasty }) => {
    const other = featuredKings[ruler.id]?.name.fa
    return { id: ruler.id, name: ruler.name, dynasty: dynasty.name, start: ruler.start, ...(other && other !== ruler.name ? { aliases: [other] } : {}) }
  })
  .sort((a, b) => a.start - b.start)

export interface ChoiceQuiz { date: string; number: number; clue: Clue; options: { id: string; name: string }[] }

/** The home page's short form of the day's riddle: its first clue and three names, one of them the answer. The other
 * two come from the same pool of answers, from other dynasties (so the dynasty alone does not give it away), chosen
 * and ordered by the date: every reader sees the same three. The answer is judged by `judge`, as in the game. */
export function choiceQuiz(date: string): ChoiceQuiz {
  const puzzle = buildPuzzle(date)
  const answer = figureFor(puzzle.number)
  const others = FIGURES.filter((f) => f.dynasty.slug !== answer.dynasty.slug)
  const a = pickIndex(others.length, puzzle.number, 'chistan-choice-a')
  const rest = others.filter((_, i) => i !== a)
  const b = pickIndex(rest.length, puzzle.number, 'chistan-choice-b')
  const names = [answer, others[a], rest[b]].map((f) => ({ id: f.ruler.id, name: f.ruler.name }))
  const at = pickIndex(3, puzzle.number, 'chistan-choice-at')
  const options = [names[1], names[2]]
  options.splice(at, 0, names[0])
  return { date, number: puzzle.number, clue: puzzle.clues[0], options }
}
