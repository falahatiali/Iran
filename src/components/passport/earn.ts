/* Earning stamps from features that are not page reads (the quiz answers in place). */
import { quizStamps, type SpecialStamp } from '../../lib/passport/stamps'
import { passportStore } from '../../lib/passport/store'
import { announce } from './announce'

/** after a quiz answer: the first-answer stamp and, at a run of seven, the week stamp */
export function earnQuizStamps(stats: { played: number; best: number }) {
  try { void announce(passportStore.earn(quizStamps(stats)), 'آزمونک روز') } catch { /* the quiz never fails for the passport */ }
}

/** after the home page's first caravan stop: its stamp, announced like any other */
export function earnSpecialStamp(id: SpecialStamp, where: string): boolean {
  try {
    const r = passportStore.earn([id])
    void announce(r, where)
    return r.added.length > 0
  } catch { return false /* the caravan never fails for the passport */ }
}
