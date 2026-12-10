/* Tells the reader what a new stamp brought: the stamp, and any badge it completed. Names come from the catalog;
 * when the catalog cannot be fetched the page's own title names the stamp and badges wait for the passport page. */
import { evaluateBadges, newlyEarned } from '../../lib/passport/badges'
import { stampLabel } from '../../lib/passport/catalog'
import { stampIds } from '../../lib/passport/state'
import type { EarnResult } from '../../lib/passport/store'
import { loadCatalog } from './catalogClient'
import { toasts } from './toasts'
import { trackEvent } from '../../lib/metrics'

export async function announce(r: EarnResult, fallbackTitle: string) {
  if (!r.added.length) return
  for (const id of r.added) trackEvent('stamp_earned', { stamp: id, where: typeof location === 'undefined' ? '' : location.pathname })
  try {
    const c = await loadCatalog()
    for (const id of r.added) toasts.push({ kind: 'stamp', title: stampLabel(c, id) ?? fallbackTitle })
    for (const b of newlyEarned(evaluateBadges(c, stampIds(r.before)), evaluateBadges(c, stampIds(r.after)))) {
      toasts.push({ kind: 'badge', title: b.name, glyph: b.glyph })
      trackEvent('badge_earned', { badge: b.id })
    }
  } catch {
    if (fallbackTitle) toasts.push({ kind: 'stamp', title: fallbackTitle })
  }
}
