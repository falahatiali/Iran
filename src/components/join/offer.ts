/* The door between an earned moment and the offer: `offerJoin('stamp', 'هخامنشیان')` from anywhere. It only remembers
 * the latest wish; `JoinPrompt` decides whether a guest sees it (lib/join.ts). Costs nothing for a signed-in reader. */
import type { JoinReason } from '../../lib/join'

export interface JoinOffer { id: number; reason: JoinReason; title?: string }

let current: JoinOffer | null = null
let seq = 0
const subs = new Set<() => void>()

export const joinOffer = {
  get: () => current,
  clear() { current = null; subs.forEach((f) => f()) },
  subscribe(fn: () => void) { subs.add(fn); return () => { subs.delete(fn) } },
}

export function offerJoin(reason: JoinReason, title?: string): void {
  current = { id: ++seq, reason, title }
  subs.forEach((f) => f())
}
