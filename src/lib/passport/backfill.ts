/* Stamps a reader already earned before the passport existed, found in what this device kept: dossiers read past
 * half way (the reading progress) and the quiz record. Pure; the tracker adds them once, quietly. */
import type { ReadingState } from '../progress/reading'
import { READ_PCT } from '../progress/reading'
import { quizStats, type QuizState } from '../retention/quiz'
import { quizStamps, stampForPath, type StampId } from './stamps'

export function stampsFromHistory(reading: ReadingState, quiz: QuizState, today: string): StampId[] {
  const out = new Set<StampId>()
  for (const [path, v] of Object.entries(reading.seen ?? {})) {
    const rule = stampForPath(path)
    // a dossier the reader got half way through; the daily pages are not in the reading history
    if (rule && rule.minDepth > 0 && (v?.pct ?? 0) >= READ_PCT) out.add(rule.id)
  }
  for (const id of quizStamps(quizStats(quiz, today))) out.add(id)
  return [...out]
}
