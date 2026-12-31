/* «ایرانِ بی‌پایان»: the rules of the endless game, with no screen in them. Three lives, questions that get harder,
 * a new rule after every five right answers, a boss at every tenth question. The screen calls `advance` for the
 * next question, `answer` for a tap and `tick` for passing time; each returns a new run. */
import { PROVINCE_MAP } from '../../data/provinces/map'
import type { Place } from './places'

export type Rule = 'invisible' | 'flood' | 'sand' | 'scorch'
/** the order in which the rules switch on */
export const RULES: readonly Rule[] = ['invisible', 'flood', 'sand', 'scorch']
export const LIVES = 3
export const RULE_EVERY = 5
export const BOSS_EVERY = 10
export const BOSS_SIZE = 5
export const BOSS_MS = 20_000
/** the time to find a place that is under water */
export const FLOOD_MS = 12_000
/** a scorched province stays locked for this many questions */
export const SCORCH_FOR = 3
const FLOOD_START = 0.12, FLOOD_MIN = 0.04, FLOOD_MAX = 0.9, FLOOD_BACK = 0.07, FLOOD_BACK_TIMEOUT = 0.2
const FAKE_CHANCE = 0.14

export type QType = 'province' | 'city' | 'county' | 'town'
export interface EQ { type: QType; slug: string; fake?: string; boss?: boolean }
export type News = Rule | 'deep' | 'boss'
export type Cause = Rule | 'fake' | 'plain'
export type Result = 'right' | 'wrong' | 'timeout' | 'boss-won' | 'boss-lost'

export interface Pools {
  provinces: readonly string[]
  /** where each province's name is written: its middle */
  at: Readonly<Record<string, readonly [number, number]>>
  /** the big cities, largest first */
  cities: readonly Place[]
  /** counties and towns that may be asked (each inside a province with enough dots) */
  counties: readonly Place[]
  towns: readonly Place[]
  fakes: readonly string[]
}

export interface Run {
  lives: number
  /** right answers so far: the questions survived */
  right: number
  /** the number of the question on the screen (1 for the first) */
  asked: number
  streak: number
  q: EQ | null
  /** a boss: the places still to find, the first being the one asked now */
  boss: string[] | null
  rules: Rule[]
  /** the second step of «ایرانِ نامرئی»: the outline goes too */
  deep: boolean
  /** the share of the map under water, from the south */
  flood: number
  /** ms left for this question, when it has a clock */
  clock: number | null
  /** province → the last question for which it stays locked */
  scorched: Record<string, number>
  seen: string[]
  result: Result | null
  /** what begins with this question, for the banner */
  news: News[]
  lastFake: boolean
  /** what took the last life */
  cause: Cause
  over: boolean
}

export const newRun = (): Run => ({
  lives: LIVES, right: 0, asked: 0, streak: 0, q: null, boss: null, rules: [], deep: false, flood: 0, clock: null,
  scorched: {}, seen: [], result: null, news: [], lastFake: false, cause: 'plain', over: false,
})

const has = (run: Run, rule: Rule) => run.rules.includes(rule)
const pick = <T>(list: readonly T[], rnd: () => number): T => list[Math.min(list.length - 1, Math.floor(rnd() * list.length))]
const listOf = (type: QType, pools: Pools) => (type === 'county' ? pools.counties : type === 'town' ? pools.towns : pools.cities)

/** where the place asked lies; nothing for an invented name */
export function targetOf(q: EQ, pools: Pools): readonly [number, number] | undefined {
  if (q.fake) return undefined
  if (q.type === 'province') return pools.at[q.slug]
  const p = listOf(q.type, pools).find((x) => x.id === q.slug)
  return p && [p.x, p.y]
}
/** the y of the water's edge */
export const waterline = (flood: number) => PROVINCE_MAP.height * (1 - flood)
export function underWater(q: EQ, flood: number, pools: Pools): boolean {
  const t = targetOf(q, pools)
  return !!t && flood > 0 && t[1] > waterline(flood)
}

/** 0: provinces; 1: big cities; 2: cities and counties; 3: counties and small towns */
export const stageOf = (right: number) => Math.min(3, Math.floor(right / RULE_EVERY))
const MIX: readonly (readonly [QType, number])[][] = [
  [['province', 1]],
  [['city', 0.7], ['province', 0.3]],
  [['city', 0.4], ['county', 0.4], ['province', 0.2]],
  [['county', 0.35], ['town', 0.35], ['city', 0.2], ['province', 0.1]],
]

function question(run: Run, pools: Pools, rnd: () => number): EQ {
  const stage = stageOf(run.right)
  let roll = rnd(), type: QType = MIX[stage][0][0]
  for (const [t, w] of MIX[stage]) { type = t; if ((roll -= w) < 0) break }
  const locked = (province: string) => (run.scorched[province] ?? 0) >= run.asked
  const seen = new Set(run.seen)
  const ids = (t: QType): { id: string; province: string }[] => {
    if (t === 'province') return pools.provinces.map((p) => ({ id: p, province: p }))
    const list = t === 'city' && stage === 1 ? pools.cities.slice(0, 30) : listOf(t, pools)
    return list.map((p) => ({ id: p.id, province: p.province }))
  }
  // first what was not asked before and is not locked; then anything not locked; then anything at all
  const all = ids(type).length ? ids(type) : ids('province')
  const open = all.filter((c) => !locked(c.province))
  const fresh = open.filter((c) => !seen.has(c.id))
  const chosen = pick(fresh.length ? fresh : open.length ? open : all, rnd)
  if (stage >= 1 && !run.lastFake && pools.fakes.length && rnd() < FAKE_CHANCE) {
    const names = pools.fakes.filter((f) => !seen.has(`f:${f}`))
    // the real place only says which part of the map is shown
    return { type: ids(type).length ? type : 'province', slug: chosen.id, fake: pick(names.length ? names : pools.fakes, rnd) }
  }
  return { type: ids(type).length ? type : 'province', slug: chosen.id }
}

/** five county centres that lie near each other in one province, or null when no province has enough */
function bossTargets(run: Run, pools: Pools, rnd: () => number): string[] | null {
  const by = new Map<string, Place[]>()
  for (const c of pools.counties) if ((run.scorched[c.province] ?? 0) < run.asked) by.set(c.province, [...(by.get(c.province) ?? []), c])
  const wide = [...by.values()].filter((l) => l.length > BOSS_SIZE)
  if (!wide.length) return null
  const list = pick(wide, rnd), seed = pick(list, rnd)
  const near = [...list].sort((a, b) => Math.hypot(a.x - seed.x, a.y - seed.y) - Math.hypot(b.x - seed.x, b.y - seed.y)).slice(0, BOSS_SIZE)
  // asked from the seed outwards would be a pattern: mix them
  for (let i = near.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [near[i], near[j]] = [near[j], near[i]] }
  return near.map((p) => p.id)
}

/** The next question (the first, when the run is new); ends the run when no life is left. */
export function advance(run: Run, pools: Pools, rnd: () => number = Math.random): Run {
  if (run.over) return run
  if (run.lives <= 0) return { ...run, over: true, result: null, clock: null, news: [] }
  const next: Run = { ...run, asked: run.asked + 1, result: null, boss: null, clock: null, news: [], rules: [...run.rules] }
  const due = Math.floor(next.right / RULE_EVERY)
  if (next.rules.length < Math.min(due, RULES.length)) {
    const rule = RULES[next.rules.length]
    next.rules.push(rule); next.news.push(rule)
    if (rule === 'flood') next.flood = FLOOD_START
  } else if (due > RULES.length && !next.deep) { next.deep = true; next.news.push('deep') }
  const boss = next.asked % BOSS_EVERY === 0 ? bossTargets(next, pools, rnd) : null
  if (boss) {
    next.boss = boss; next.q = { type: 'county', slug: boss[0], boss: true }; next.clock = BOSS_MS; next.news.push('boss'); next.lastFake = false
  } else {
    next.q = question(next, pools, rnd)
    next.lastFake = !!next.q.fake
    if (has(next, 'flood') && underWater(next.q, next.flood, pools)) next.clock = FLOOD_MS
  }
  next.seen = [...next.seen, next.q.fake ? `f:${next.q.fake}` : next.q.slug].slice(-400)
  return next
}

export interface Tap {
  /** the province or the dot tapped; nothing for «همچین جایی نداریم!» */
  id?: string
  /** the province the tap fell in, when known */
  province?: string
}

/** A tap on the map, or (with no id) the «همچین جایی نداریم!» button. */
export function answer(run: Run, tap: Tap): Run {
  const q = run.q
  if (!q || run.result || run.over) return run
  if (run.boss) {
    if (tap.id !== run.boss[0]) return { ...run, result: 'boss-lost', streak: 0, clock: null }
    const rest = run.boss.slice(1)
    if (rest.length) return { ...run, boss: rest, q: { ...q, slug: rest[0] } }
    // the boss is beaten: a life back, the water sent home and the burnt land healed
    return { ...run, boss: [], result: 'boss-won', right: run.right + 1, streak: run.streak + 1, clock: null, lives: Math.min(LIVES, run.lives + 1), flood: has(run, 'flood') ? FLOOD_MIN : 0, scorched: {} }
  }
  const right = q.fake ? tap.id === undefined : tap.id === q.slug
  if (right) return { ...run, result: 'right', right: run.right + 1, streak: run.streak + 1, clock: null, flood: has(run, 'flood') ? Math.max(FLOOD_MIN, run.flood - FLOOD_BACK) : 0 }
  const scorched = has(run, 'scorch') && tap.province ? { ...run.scorched, [tap.province]: run.asked + SCORCH_FOR } : run.scorched
  return { ...run, result: 'wrong', lives: run.lives - 1, streak: 0, clock: null, scorched, cause: q.fake ? 'fake' : run.rules[run.rules.length - 1] ?? 'plain' }
}

/** `ms` have passed while the question was open: the water rises and a clock runs down. */
export function tick(run: Run, ms: number, pools: Pools): Run {
  const q = run.q
  if (!q || run.result || run.over) return run
  if (run.boss) {
    const clock = (run.clock ?? BOSS_MS) - ms
    return clock > 0 ? { ...run, clock } : { ...run, clock: 0, result: 'boss-lost', streak: 0 }
  }
  if (!has(run, 'flood')) return run
  const flood = Math.min(FLOOD_MAX, run.flood + ((0.01 + 0.0004 * Math.min(run.right, 40)) * ms) / 1000)
  let clock = run.clock
  if (clock == null && underWater(q, flood, pools)) clock = FLOOD_MS
  if (clock == null) return { ...run, flood }
  clock -= ms
  if (clock > 0) return { ...run, flood, clock }
  return { ...run, clock: 0, result: 'timeout', lives: run.lives - 1, streak: 0, cause: 'flood', flood: Math.max(FLOOD_MIN, flood - FLOOD_BACK_TIMEOUT) }
}

/** the provinces that cannot be tapped now */
export const lockedNow = (run: Run): string[] => Object.keys(run.scorched).filter((p) => run.scorched[p] >= run.asked)
