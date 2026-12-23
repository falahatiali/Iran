/* «راه خون»: two people of the Shahnameh, and the reader walks from one to the other, one tie of kin at a time.
 * The day's pair comes from the date; a result travels as «from.to.steps» and is checked against the graph. */
import { kin, people, personById } from '../../data/shahnameh/dossier/people'
import { distance, graphOf, puzzlePairs, type Graph } from './kin'

export const RAH_GRAPH: Graph = graphOf(kin)
export const RAH_MIN = 3
export const RAH_MAX = 7
export const RAH_STEP_LIMIT = 40

/** only people a reader can be asked about: named in the book and with kin */
const PLAYERS = people.filter((p) => !['iraj-daughter', 'pashang-iran', 'qeysar', 'viseh', 'aurand', 'kaypashin', 'zadsham', 'merdas'].includes(p.id) && RAH_GRAPH.has(p.id)).map((p) => p.id)
export const PUZZLES: [string, string][] = puzzlePairs(RAH_GRAPH, PLAYERS, RAH_MIN, RAH_MAX)

export interface Puzzle { from: string; to: string; par: number }

function puzzleAt(i: number, flip: boolean): Puzzle {
  const [a, b] = PUZZLES[((i % PUZZLES.length) + PUZZLES.length) % PUZZLES.length]
  const [from, to] = flip ? [b, a] : [a, b]
  return { from, to, par: distance(RAH_GRAPH, from, to)! }
}

/** a fixed scramble of the day number, so neighbouring days do not get neighbouring pairs */
const scramble = (n: number) => { let x = (n ^ 0x9e3779b9) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0; return (x ^ (x >>> 16)) >>> 0 }

export const dailyPuzzle = (dayNumber: number): Puzzle => { const h = scramble(dayNumber); return puzzleAt(h, (h & 1024) !== 0) }
export const randomPuzzle = (rand: () => number = Math.random): Puzzle => puzzleAt(Math.floor(rand() * PUZZLES.length), rand() < 0.5)

/** A puzzle a link asks for, when the two people exist and a road joins them. */
export function puzzleOf(from: string | undefined, to: string | undefined): Puzzle | null {
  if (!from || !to || from === to || !personById[from] || !personById[to]) return null
  const par = distance(RAH_GRAPH, from, to)
  return par === null || par < 2 ? null : { from, to, par }
}

export const encodeResult = (from: string, to: string, steps: number) => `${from}.${to}.${steps}`

export function decodeResult(code: string): (Puzzle & { steps: number }) | null {
  const m = /^([a-z][a-z-]{1,24})\.([a-z][a-z-]{1,24})\.(\d{1,2})$/.exec(code)
  if (!m) return null
  const p = puzzleOf(m[1], m[2])
  const steps = Number(m[3])
  // «0» is the card of the puzzle itself, before anyone's result
  if (!p || (steps !== 0 && steps < p.par) || steps > RAH_STEP_LIMIT) return null
  return { ...p, steps }
}

export const RAH_SIZES = {
  story: { w: 1080, h: 1920, label: 'استوری' },
  post: { w: 1080, h: 1350, label: 'پست' },
  square: { w: 1080, h: 1080, label: 'مربع' },
  wide: { w: 1200, h: 630, label: 'پیوند' },
} as const
export type RahSize = keyof typeof RAH_SIZES
export const isRahSize = (s: string): s is RahSize => s in RAH_SIZES

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })

export const rahPagePath = (p: { from: string; to: string }) => `/shahnameh/rah-khun?from=${p.from}&to=${p.to}`
export const rahImagePath = (code: string, size: RahSize) => `/card/rah-khun/${code}/${size}`
export const rahFileName = (p: { from: string; to: string }, size: RahSize) => `iiraan-rah-khun-${p.from}-${p.to}-${size}.png`

export function rahVerdict(steps: number, par: number): string {
  return steps === par ? 'کوتاه‌ترین راه را پیدا کردی.' : `کوتاه‌ترین راه ${fa(par)} پیوند است.`
}

/** The words that travel with a result: the two names and the count, never the road itself. */
export function rahText(r: Puzzle & { steps: number }): string {
  return `راه خون: از ${personById[r.from].name} تا ${personById[r.to].name} با ${fa(r.steps)} پیوند خویشاوندی رسیدم. ${r.steps === r.par ? 'این کوتاه‌ترین راه است.' : `کوتاه‌ترین راه ${fa(r.par)} پیوند است.`}\nتو با چند پیوند می‌رسی؟`
}
