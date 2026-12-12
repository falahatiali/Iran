/* Where «آزمونک روز» keeps the reader's days in the browser (localStorage), with a way to hear of changes so the
 * account sync can follow them. Tolerant of a browser with no storage: the days then last only for the visit. */
import { EMPTY_QUIZ, QUIZ_STORE_KEY, parseQuizState, type QuizState } from './quiz'

const subs = new Set<() => void>()
let memory: QuizState | null = null

export const quizStore = {
  read(): QuizState {
    try { return parseQuizState(localStorage.getItem(QUIZ_STORE_KEY)) } catch { return memory ?? EMPTY_QUIZ }
  },
  write(s: QuizState) {
    memory = s
    try { localStorage.setItem(QUIZ_STORE_KEY, JSON.stringify(s)) } catch { /* private mode: kept for this visit only */ }
    for (const fn of subs) fn()
  },
  clear() {
    memory = null
    try { localStorage.removeItem(QUIZ_STORE_KEY) } catch { /* nothing to clear */ }
    for (const fn of subs) fn()
  },
  subscribe(fn: () => void) { subs.add(fn); return () => { subs.delete(fn) } },
}
