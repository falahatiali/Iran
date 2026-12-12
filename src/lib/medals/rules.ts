/* «نشان‌های دودمانی»: how much reading earns which grade of which medal. Pure.
 * A medal's grade follows from the passport's stamps (lib/passport), so it can never disagree with them:
 *   مفرغ (bronze)  the dynasty's own page read (its stamp);
 *   سیم (silver)   bronze, and half of the dynasty's rulers read (at most six);
 *   زر (gold)      bronze, and all of its rulers read (at most twelve).
 * Two grand medals follow from the medals: فردوسی (bronze or better in every dynasty) and کوروش (gold in every dynasty).
 * The third, بیهقی, follows from the proposals an admin accepted (lib/contributions): one, five, twenty. */
import { beyhaqiGrade, beyhaqiNext, BEYHAQI_STEPS } from '../contributions/rules'
import { DYNASTY_MEDALS, GRAND_MEDALS, type MedalDef } from './catalog'

export type Grade = 1 | 2 | 3
export const GRADES: readonly Grade[] = [1, 2, 3]
export const GRADE_NAMES: Record<Grade, string> = { 1: 'مفرغ', 2: 'سیم', 3: 'زر' }

/** A dynasty and the ids of its rulers: what the medal counts. Built on the server from the site's data. */
export interface Shelf { dynasty: string; rulers: readonly string[] }

/** The most rulers a grade asks for, so that a dynasty of thirty-one kings is not an errand */
export const SILVER_CAP = 6
export const GOLD_CAP = 12

/** How many rulers of a dynasty with `n` of them the silver and the gold ask for (always at least one). */
export function rulersNeeded(n: number): { silver: number; gold: number } {
  const total = Math.max(1, n)
  return { silver: Math.min(SILVER_CAP, Math.ceil(total / 2)), gold: Math.min(GOLD_CAP, total) }
}

export interface Standing {
  medal: MedalDef
  /** 0 when not yet earned */
  grade: Grade | 0
  /** dynasty medals: rulers read of the dynasty. Grand medals: dynasties that count toward it. */
  have: number
  /** dynasty medals: rulers of the dynasty. Grand medals: all the dynasties. */
  total: number
  /** the grade the next step brings; null at the top */
  next: Grade | null
  /** dynasty medals: how many rulers the next grade asks for in all (0 for bronze); grand medals: the dynasties needed */
  needed: number
}

const has = (held: ReadonlySet<string>, id: string) => held.has(id)

function dynastyStanding(medal: MedalDef, shelf: Shelf, held: ReadonlySet<string>): Standing {
  const read = shelf.rulers.filter((r) => has(held, `figure:${r}`)).length
  const need = rulersNeeded(shelf.rulers.length)
  const grade: Grade | 0 = !has(held, `dynasty:${shelf.dynasty}`) ? 0 : read >= need.gold ? 3 : read >= need.silver ? 2 : 1
  const next = grade === 3 ? null : ((grade + 1) as Grade)
  const needed = next === 2 ? need.silver : next === 3 ? need.gold : 0
  return { medal, grade, have: read, total: shelf.rulers.length, next, needed }
}

/** «نشان بیهقی»: its grades count accepted proposals, not stamps. For the grand medal's standing, `have` is the accepted count. */
function beyhaqiStanding(medal: MedalDef, accepted: number): Standing {
  const grade = beyhaqiGrade(accepted)
  return { medal, grade, have: accepted, total: BEYHAQI_STEPS[2], next: grade === 3 ? null : ((grade + 1) as Grade), needed: beyhaqiNext(accepted) ?? 0 }
}

/** True for the grand medal that follows from accepted proposals, not from reading. */
export const isContributionMedal = (m: MedalDef) => m.id === 'grand-beyhaqi'

/** Every medal's standing for a reader holding these stamps (and this many accepted proposals), in the catalog's order
 * (dynasties, then the grand medals). */
export function standings(shelves: readonly Shelf[], held: ReadonlySet<string>, accepted = 0): Standing[] {
  const bySlug = new Map(shelves.map((s) => [s.dynasty, s]))
  const dynasty = DYNASTY_MEDALS.map((m) => dynastyStanding(m, bySlug.get(m.dynasty ?? '') ?? { dynasty: m.dynasty ?? '', rulers: [] }, held))
  const total = dynasty.length
  const grand = GRAND_MEDALS.map((medal): Standing => {
    if (isContributionMedal(medal)) return beyhaqiStanding(medal, accepted)
    const need = medal.id === 'grand-cyrus' ? 3 : 1
    const have = dynasty.filter((s) => s.grade >= need).length
    return { medal, grade: have >= total ? 3 : 0, have, total, next: have >= total ? null : 3, needed: total }
  })
  return [...dynasty, ...grand]
}

/** What to store for an account: every medal held, at its grade. */
export const earnedGrades = (all: readonly Standing[]): { medalId: string; grade: Grade }[] =>
  all.flatMap((s) => (s.grade ? [{ medalId: s.medal.id, grade: s.grade }] : []))

/** The standing that is closest to its next grade among the ones begun: the reader's «next step». Null when nothing is
 * begun. Ties go to the earlier medal. Grand medals are never suggested (they follow from the others). */
export function nextStep(all: readonly Standing[]): Standing | null {
  let best: Standing | null = null
  let bestLeft = Infinity
  for (const s of all) {
    if (s.medal.dynasty === null || s.next === null || s.grade === 0) continue
    const left = Math.max(1, s.needed - s.have)
    if (left < bestLeft) { best = s; bestLeft = left }
  }
  return best
}
