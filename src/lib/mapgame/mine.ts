/* «ایرانِ من»: what one reader has found on the map, kept in this browser. A province or a county found at the
 * first tap is coloured, and found again it rises: مفرغ, then سیم, then زر. Also the best score of each kind of
 * round. Pure functions over a small JSON value; the page reads and writes it (see `mineStore`). */
import type { Question, RoundKind } from './round'

export interface Mine {
  v: 1
  /** province slug → times found at the first tap */
  p: Record<string, number>
  /** county id (`c:<province>:<county>`) → times found at the first tap */
  c: Record<string, number>
  /** the best score of a counted round, by kind */
  best: Partial<Record<RoundKind, number>>
}
export const EMPTY_MINE: Mine = { v: 1, p: {}, c: {}, best: {} }

export type Level = 0 | 1 | 2 | 3
export const LEVEL_FA = ['', 'مفرغ', 'سیم', 'زر'] as const
/** found once: مفرغ; three times: سیم; six times: زر */
export const SILVER = 3, GOLD = 6
export const levelOf = (n: number | undefined): Level => (!n || n < 1 ? 0 : n < SILVER ? 1 : n < GOLD ? 2 : 3)
const CAP = 99

const clean = (raw: unknown): Record<string, number> => {
  const out: Record<string, number> = {}
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out
  for (const [k, v] of Object.entries(raw as Record<string, unknown>).slice(0, 2000)) {
    if (typeof v === 'number' && Number.isFinite(v) && v >= 1 && k.length <= 80) out[k] = Math.min(CAP, Math.floor(v))
  }
  return out
}
/** whatever was stored → a value the page can trust */
export function readMine(raw: unknown): Mine {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Mine>
  return { v: 1, p: clean(r.p), c: clean(r.c), best: clean(r.best) as Mine['best'] }
}

/** a province or a county found at the first tap; other kinds of place leave the map as it is */
export function found(mine: Mine, q: Pick<Question, 'type' | 'slug'>): Mine {
  if (q.type === 'province') return { ...mine, p: { ...mine.p, [q.slug]: Math.min(CAP, (mine.p[q.slug] ?? 0) + 1) } }
  if (q.type === 'county') return { ...mine, c: { ...mine.c, [q.slug]: Math.min(CAP, (mine.c[q.slug] ?? 0) + 1) } }
  return mine
}
/** a finished round: the record of its kind, and whether this score is a new one */
export function scored(mine: Mine, kind: RoundKind, score: number): { mine: Mine; record: boolean; best: number } {
  const old = mine.best[kind] ?? 0
  return score > old ? { mine: { ...mine, best: { ...mine.best, [kind]: score } }, record: true, best: score } : { mine, record: false, best: old }
}

/** county ids by province, as the game's list has them */
export type CountyIds = Readonly<Record<string, readonly string[]>>
export interface Progress { provinces: number; provinceTotal: number; counties: number; countyTotal: number }
export function progress(mine: Mine, provinces: readonly string[], counties: CountyIds): Progress {
  const all = Object.values(counties).flat()
  return { provinces: provinces.filter((p) => mine.p[p]).length, provinceTotal: provinces.length, counties: all.filter((c) => mine.c[c]).length, countyTotal: all.length }
}

export type Goal = { kind: 'province'; left: number } | { kind: 'county'; province: string; left: number }
/** The nearest thing to finish: the province with the fewest counties left (of those begun), else the provinces
 * themselves. Null when nothing is begun or all is done. */
export function nearestGoal(mine: Mine, provinces: readonly string[], counties: CountyIds): Goal | null {
  let best: Goal | null = null
  for (const [province, ids] of Object.entries(counties)) {
    const done = ids.filter((c) => mine.c[c]).length, left = ids.length - done
    if (done > 0 && left > 0 && (!best || left < best.left)) best = { kind: 'county', province, left }
  }
  const left = provinces.filter((p) => !mine.p[p]).length
  if (left > 0 && left < provinces.length && (!best || left <= best.left)) best = { kind: 'province', left }
  return best
}

/** «این بخش را قوی کن»: while a province is still uncoloured, the provinces found least; after that, the counties
 * found least in the province whose counties are weakest. Up to `n` questions, the weakest first. */
export function weakest(mine: Mine, provinces: readonly string[], counties: CountyIds, n: number, minChoices: number): { province?: string; questions: Question[] } {
  const byLeast = <T extends string>(ids: readonly T[], count: (id: T) => number) => [...ids].sort((a, b) => count(a) - count(b))
  if (provinces.some((p) => !mine.p[p]) || !Object.keys(counties).length) {
    return { questions: byLeast(provinces, (p) => mine.p[p] ?? 0).slice(0, n).map((slug) => ({ type: 'province', slug })) }
  }
  let pick = '', low = Infinity
  for (const [province, ids] of Object.entries(counties)) {
    if (ids.length < minChoices) continue
    const share = ids.reduce((s, c) => s + levelOf(mine.c[c]), 0) / ids.length
    if (share < low) { low = share; pick = province }
  }
  return { province: pick, questions: byLeast(counties[pick] ?? [], (c) => mine.c[c] ?? 0).slice(0, n).map((slug) => ({ type: 'county', slug })) }
}

const KEY = 'ih_mapgame_mine_v1'
/** the copy in this browser; a browser without storage keeps nothing and breaks nothing */
export const mineStore = {
  read(): Mine { try { return readMine(JSON.parse(localStorage.getItem(KEY) ?? 'null')) } catch { return EMPTY_MINE } },
  write(mine: Mine): void { try { localStorage.setItem(KEY, JSON.stringify(mine)) } catch { /* private mode or full */ } },
}
