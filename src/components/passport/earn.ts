/* Earning stamps from features that are not page reads (the quiz answers in place). */
import { quizStamps } from '../../lib/passport/stamps'
import { passportStore } from '../../lib/passport/store'
import { announce } from './announce'

/** after a quiz answer: the first-answer stamp and, at a run of seven, the week stamp */
export function earnQuizStamps(stats: { played: number; best: number }) {
  try { void announce(passportStore.earn(quizStamps(stats)), 'آزمونک روز') } catch { /* the quiz never fails for the passport */ }
}
