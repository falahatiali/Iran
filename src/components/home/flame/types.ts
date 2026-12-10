/* The fire's contract with the page. Any drawing of the آتشدان (this folder's, or the six-stage prototype with its
 * reserve day once it lands) takes these props and nothing else; the streak rules stay in lib/home/fire. */
import type { FireView } from '../../../lib/home/fire'

export interface FlameProps {
  /** consecutive local days, 1 or more */
  streak: number
  /** 1–6 (lib/home/fire flameStage) */
  stage: number
  /** a missed day: the fire stays lit, smaller and darker */
  dimmed: boolean
  /** what happened on this visit, for the one-time animation */
  change: FireView['change']
  /** small (the first stop) or large (the returning view) */
  size?: 'sm' | 'lg'
}
