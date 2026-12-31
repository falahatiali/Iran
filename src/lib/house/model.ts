/* «خانه و حریم»: what a walk shows of the plan at a step. Pure. */
import { part, WALKS, type Mark, type PartId, type Walk } from '../../data/house/house'

export const walkById = (id: string): Walk | undefined => WALKS.find((w) => w.id === id)
/** how each part looks when the walker has reached step `i` (0-based): reached = seen so far, the step's part = now; closed parts of this walk stay closed throughout */
export function stateAt(walk: Walk, i: number): Record<PartId, 'now' | 'seen' | 'closed' | 'none'> {
  const out = Object.fromEntries((['wall', 'dalan', 'court', 'biruni', 'curtain', 'andarun', 'service', 'badgir', 'summer'] as PartId[]).map((p) => [p, 'none'])) as Record<PartId, 'now' | 'seen' | 'closed' | 'none'>
  for (const c of walk.closed) out[c] = 'closed'
  walk.steps.slice(0, i + 1).forEach((s, k) => { out[s.part] = s.mark === 'closed' ? 'closed' : k === i ? 'now' : 'seen' })
  if (walk.steps[i].mark === 'closed') out[walk.steps[i].part] = 'closed'
  return out
}
export const markWord: Record<Mark, string> = { open: 'می‌توانست برود', closed: 'بسته بود', unknown: 'نمی‌دانیم' }
export const stepLabel = (walk: Walk, i: number): string => `${walk.steps[i].text} (${markWord[walk.steps[i].mark]}؛ ${part(walk.steps[i].part).name})`
