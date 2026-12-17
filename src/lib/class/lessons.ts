/* The lessons of «کلاس من». A lesson is a topic and a seed: one dynasty of the site (its page to read, then eight
 * questions about it) or a mixed quiz (the ten questions of a cup). Every question and its answer is read from the
 * site's own data (a dynasty's rulers and their years, its capital, its era, its place in time): nothing is written
 * here by hand, so a correction to the data corrects the lesson. Pure. */
import { dynasties } from '../../data/dynasties'
import type { Dynasty } from '../../data/types'
import { cupQuestions } from '../cup/model'
import type { DuelQuestion } from '../duel/questions'
import { eraNames } from '../format'
import { mulberry32, shuffle } from '../play/rng'

export type Topic = 'mix' | `dynasty:${string}`
export type LessonQuestion = DuelQuestion
export const LESSON_QUESTIONS = 8

type Rnd = () => number
const pick = <T>(list: readonly T[], rnd: Rnd): T => list[Math.floor(rnd() * list.length)]
function among(right: string, others: readonly string[], rnd: Rnd, wrongCount = 3): { options: string[]; answer: number } | null {
  const wrong = shuffle([...new Set(others)].filter((o) => o !== right), rnd).slice(0, wrongCount)
  if (wrong.length < 2) return null
  const options = shuffle([right, ...wrong], rnd)
  return { options, answer: options.indexOf(right) }
}

/** a dynasty can be a lesson when it has enough rulers to ask about */
const TEACHABLE = dynasties.filter((d) => d.rulers.length >= 3)
/** the capitals of a dynasty as the data lists them; none when the line is a description, not a list */
export const capitalsOf = (d: Dynasty): string[] => (!d.capital || /[؛()]/.test(d.capital) ? [] : d.capital.split('،').map((c) => c.trim()).filter(Boolean))
const ALL_CAPITALS = [...new Set(dynasties.flatMap(capitalsOf))]

type Maker = (d: Dynasty, rnd: Rnd) => Omit<LessonQuestion, 'href' | 'kind'> | null
const MAKERS: Maker[] = [
  // one of its rulers among rulers of others
  (d, rnd) => {
    const r = pick(d.rulers, rnd)
    const mine = new Set(d.rulers.map((x) => x.name))
    const others = TEACHABLE.filter((x) => x.slug !== d.slug).flatMap((x) => x.rulers.map((y) => y.name)).filter((n) => !mine.has(n))
    const a = among(r.name, shuffle(others, rnd).slice(0, 12), rnd)
    return a && { q: `کدام‌یک از فرمانروایان ${d.name} بود؟`, ...a, fact: `${r.name} از ${d.name} بود.` }
  },
  // the one who was not
  (d, rnd) => {
    const mine = new Set(d.rulers.map((x) => x.name))
    const others = TEACHABLE.filter((x) => x.slug !== d.slug).flatMap((x) => x.rulers.map((y) => ({ name: y.name, of: x.name }))).filter((o) => !mine.has(o.name))
    const out = pick(others, rnd)
    const a = among(out.name, [...mine], rnd)
    return a && a.options.length === 4 ? { q: `کدام‌یک از فرمانروایان ${d.name} نبود؟`, ...a, fact: `${out.name} از ${out.of} بود، نه از ${d.name}.` } : null
  },
  // which of two came to the throne first
  (d, rnd) => {
    const [a, b] = shuffle(d.rulers, rnd)
    if (!a || !b || a.start === b.start || a.name === b.name) return null
    const first = a.start < b.start ? a : b
    return { q: `کدام‌یک زودتر در ${d.name} به فرمانروایی رسید؟`, options: [a.name, b.name], answer: a.start < b.start ? 0 : 1, fact: `در فهرست فرمانروایان ${d.name}، ${first.name} پیش از ${first === a ? b.name : a.name} آمده است.` }
  },
  // a capital
  (d, rnd) => {
    const mine = capitalsOf(d)
    if (!mine.length) return null
    const right = pick(mine, rnd)
    const a = among(right, ALL_CAPITALS.filter((c) => !mine.includes(c)), rnd)
    return a && { q: mine.length > 1 ? `کدام‌یک از پایتخت‌های ${d.name} بود؟` : `پایتخت ${d.name} کجا بود؟`, ...a, fact: mine.length > 1 ? `پایتخت‌های ${d.name}: ${mine.join('، ')}.` : `پایتخت ${d.name}، ${right} بود.` }
  },
  // its era, in the site's own division of time
  (d, rnd) => {
    const a = among(eraNames[d.era], Object.values(eraNames), rnd)
    return a && { q: `سایت ${d.name} را در کدام دوره جای داده است؟`, ...a, fact: `${d.name} در بخش «${eraNames[d.era]}» آمده است.` }
  },
  // one that began before it, among three that began after
  (d, rnd) => {
    const before = dynasties.filter((x) => x.start < d.start - 30)
    const after = dynasties.filter((x) => x.start > d.start + 30)
    if (!before.length || after.length < 3) return null
    const right = pick(before, rnd)
    const a = among(right.name, after.map((x) => x.name), rnd)
    return a && { q: `کدام دودمان پیش از ${d.name} آغاز شد؟`, ...a, fact: `${right.name} پیش از ${d.name} آغاز شد.` }
  },
  // one that began after it, among three that began before
  (d, rnd) => {
    const before = dynasties.filter((x) => x.start < d.start - 30)
    const after = dynasties.filter((x) => x.start > d.start + 30)
    if (!after.length || before.length < 3) return null
    const right = pick(after, rnd)
    const a = among(right.name, before.map((x) => x.name), rnd)
    return a && { q: `کدام دودمان پس از ${d.name} آغاز شد؟`, ...a, fact: `${right.name} پس از ${d.name} آغاز شد.` }
  },
]

export const isTopic = (t: unknown): t is Topic => t === 'mix' || (typeof t === 'string' && t.startsWith('dynasty:') && TEACHABLE.some((d) => `dynasty:${d.slug}` === t))
const dynastyOf = (t: Topic) => TEACHABLE.find((d) => `dynasty:${d.slug}` === t) ?? null
export const topicTitle = (t: Topic): string => (t === 'mix' ? 'آزمون درهم از تاریخ ایران' : dynastyOf(t)?.name ?? '')
/** the page a student reads before the questions; none for the mixed quiz */
export const topicHref = (t: Topic): string | null => (t === 'mix' ? null : `/dynasty/${t.slice('dynasty:'.length)}`)

/** what a teacher can choose from: the mixed quiz, then the dynasties era by era in time order */
export function topicChoices(): { era: string; topics: { topic: Topic; title: string }[] }[] {
  const byTime = [...TEACHABLE].sort((a, b) => a.start - b.start)
  return [
    { era: 'آزمون', topics: [{ topic: 'mix' as Topic, title: topicTitle('mix') }] },
    ...Object.entries(eraNames).map(([id, era]) => ({ era, topics: byTime.filter((d) => d.era === id).map((d) => ({ topic: `dynasty:${d.slug}` as Topic, title: d.name })) })).filter((g) => g.topics.length),
  ]
}

/** The questions of a lesson: the same for everyone in the class. */
export function lessonQuestions(topic: Topic, seed: number): LessonQuestion[] {
  if (topic === 'mix') return cupQuestions(seed)
  const d = dynastyOf(topic)
  if (!d) return []
  const rnd = mulberry32(seed)
  const out: LessonQuestion[] = []
  // rounds over the kinds in a shuffled order; a question is never asked twice, and a kind at most three times
  const used = new Map<Maker, number>()
  for (let round = 0; out.length < LESSON_QUESTIONS && round < 12; round++) {
    for (const make of shuffle(MAKERS, rnd)) {
      if (out.length >= LESSON_QUESTIONS) break
      if ((used.get(make) ?? 0) >= 3) continue
      const q = make(d, rnd)
      if (!q || out.some((x) => x.q === q.q && x.options.join('|') === q.options.join('|')) || out.some((x) => x.fact === q.fact)) continue
      used.set(make, (used.get(make) ?? 0) + 1)
      out.push({ ...q, kind: 'dynasty', href: `/dynasty/${d.slug}` })
    }
  }
  return out
}

export const cleanLessonPicks = (count: number, raw: unknown): number[] | null => {
  if (!Array.isArray(raw) || raw.length !== count) return null
  const picks = raw.map((x) => (Number.isInteger(x) && x >= 0 && x <= 3 ? (x as number) : -1))
  return picks
}
export const lessonScore = (qs: readonly LessonQuestion[], picks: readonly number[]) => qs.reduce((n, q, i) => n + (picks[i] === q.answer ? 1 : 0), 0)
