/* The measurement events of the plan (D1/D7/D30 return, stop completion, share rate), typed, so a call site cannot
 * misspell a name or send a parameter the doc does not list. They go through lib/engagement's track(), which talks to
 * the existing gtag only (no GA config here) and stays silent without consent, under Do Not Track or Global Privacy
 * Control. No parameter carries a name, an email or free text typed by the reader. In development every event is
 * also printed to the console. The list is documented in docs/analytics.md. */
import { track } from './engagement'

export interface MetricEvents {
  /** the home page's three ways in: a path picked */
  journey_start: { path: string }
  /** the first stop's question */
  first_stop_answer: { path: string; correct: boolean }
  /** any new passport stamp, wherever it was earned */
  stamp_earned: { stamp: string; where: string }
  badge_earned: { badge: string }
  /** a home card or link followed (section: hero, path, continue, chistan, fresh, leaf, footer, stamps) */
  home_section_click: { section: string; to: string }
  /** «از همان‌جا ادامه بده» */
  continue_click: { to: string; path?: string }
  /** the riddle answered: on the home page (three choices) or won in the full game */
  chistan_answer: { correct: boolean; where: 'home' }
  chistan_solved: { guesses: number; where: 'game' }
  /** a returning reader on the home page: days since the previous visit (1 = came yesterday), for D1/D7/D30 */
  visit_return: { days_since: number; streak: number }
  follow_add: { kind: string }
  reminder_subscribe: { channel: string; kind: string }
}
export type MetricName = keyof MetricEvents

const dev = (): boolean => { try { return !!import.meta.env?.DEV } catch { return false } }

export function trackEvent<K extends MetricName>(name: K, params: MetricEvents[K]): void {
  if (dev()) console.log('[track]', name, params)
  track(name, params as Record<string, string | number | boolean>)
}
