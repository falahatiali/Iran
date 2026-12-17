/* The questions of a duel. Five for a seed, one of each kind, the same five for everyone who opens the same link.
 * Every question and its answer is read from the site's own data (events and their years, provinces and their
 * centres, rulers and their dynasties, the works of poets and thinkers, World Heritage and its province): nothing
 * is written here by hand, so a correction to the data corrects the game. Pure. */
import { POETS } from '../../data/doors/poets'
import { THINKERS } from '../../data/doors/thinkers'
import { dynasties } from '../../data/dynasties'
import { HERITAGE } from '../../data/heritage'
import { ORDER_POOL } from '../../data/play/order'
import { provinces } from '../../data/provinces'
import { mulberry32, shuffle } from '../play/rng'

export type DuelKind = 'order' | 'capital' | 'dynasty' | 'work' | 'heritage'
export interface DuelQuestion {
  kind: DuelKind
  q: string
  options: string[]
  /** index of the right option */
  answer: number
  /** one line shown after the game: the fact behind the answer */
  fact: string
  /** the page of the site that says so */
  href: string
}

export const DUEL_QUESTIONS = 5
/** seconds for the whole game */
export const DUEL_SECONDS = 60

type Rnd = () => number
const pick = <T>(list: readonly T[], rnd: Rnd): T => list[Math.floor(rnd() * list.length)]
const yearFa = (y: number) => (y < 0 ? `${Math.abs(y).toLocaleString('fa-IR', { useGrouping: false })} پیش از میلاد` : `${y.toLocaleString('fa-IR', { useGrouping: false })} میلادی`)

/** the right answer among three others, shuffled */
function among(right: string, others: readonly string[], rnd: Rnd): { options: string[]; answer: number } {
  const wrong = shuffle([...new Set(others)].filter((o) => o !== right), rnd).slice(0, 3)
  const options = shuffle([right, ...wrong], rnd)
  return { options, answer: options.indexOf(right) }
}

const DYNASTIES = dynasties.filter((d) => d.rulers.length >= 3)
const WORKS = [...POETS.entries.map((e) => ({ e, path: '/poets' })), ...THINKERS.entries.map((e) => ({ e, path: '/thinkers' }))]
  .map(({ e, path }) => ({ name: e.name, href: `${path}/${e.slug}`, work: e.facts.find(([k]) => k === 'اثر' || k === 'کار بزرگ')?.[1] ?? '', path }))
  .filter((w) => w.work)
const SITES = HERITAGE.filter((h) => h.provinces.length === 1 && provinces.some((p) => p.name === h.provinces[0]))

const MAKERS: Record<DuelKind, (rnd: Rnd) => DuelQuestion> = {
  order(rnd) {
    const a = pick(ORDER_POOL, rnd)
    const far = ORDER_POOL.filter((c) => Math.abs(c.year - a.year) >= 40 && c.title !== a.title)
    const b = pick(far, rnd)
    const options = [a.title, b.title]
    return { kind: 'order', q: 'کدام زودتر رخ داد؟', options, answer: a.year < b.year ? 0 : 1, fact: `${a.title}: ${yearFa(a.year)}. ${b.title}: ${yearFa(b.year)}.`, href: '/timeline' }
  },
  capital(rnd) {
    // a province named after its centre (قم، یزد، تهران) would give the answer away
    const p = pick(provinces.filter((x) => x.capital !== x.name), rnd)
    return { kind: 'capital', q: `مرکز استان ${p.name} کدام شهر است؟`, ...among(p.capital, provinces.map((x) => x.capital), rnd), fact: `مرکز استان ${p.name}، ${p.capital} است.`, href: `/province/${p.slug}` }
  },
  dynasty(rnd) {
    const d = pick(DYNASTIES, rnd)
    const r = pick(d.rulers, rnd)
    // the other names come from other dynasties, and never share a name with a ruler of this one
    const mine = new Set(d.rulers.map((x) => x.name))
    const others = DYNASTIES.filter((x) => x.slug !== d.slug).flatMap((x) => x.rulers.map((y) => y.name)).filter((n) => !mine.has(n))
    return { kind: 'dynasty', q: `کدام‌یک از فرمانروایان ${d.name} بود؟`, ...among(r.name, shuffle(others, rnd).slice(0, 12), rnd), fact: `${r.name} از ${d.name} بود.`, href: `/dynasty/${d.slug}` }
  },
  work(rnd) {
    const w = pick(WORKS, rnd)
    return { kind: 'work', q: `این کار از کیست؟ «${w.work}»`, ...among(w.name, WORKS.filter((x) => x.path === w.path).map((x) => x.name), rnd), fact: `${w.name}: ${w.work}.`, href: w.href }
  },
  heritage(rnd) {
    const h = pick(SITES, rnd)
    return { kind: 'heritage', q: `«${h.name}»، از میراث‌های جهانی ایران، در کدام استان است؟`, ...among(h.provinces[0], provinces.map((p) => p.name), rnd), fact: `${h.name} در استان ${h.provinces[0]} است.`, href: `/heritage/${h.slug}` }
  },
}
export const DUEL_KINDS = Object.keys(MAKERS) as DuelKind[]

/** The five questions of a seed. */
export function duelQuestions(seed: number): DuelQuestion[] {
  const rnd = mulberry32(seed)
  return shuffle(DUEL_KINDS, rnd).map((k) => MAKERS[k](rnd))
}
