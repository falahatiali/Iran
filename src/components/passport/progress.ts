/* What the passport page and the home hint show, computed once from the catalog and the held stamps. Pure. */
import { evaluateBadges, nearestBadge, type BadgeProgress } from '../../lib/passport/badges'
import { allDynasties, figureCount, type PassportCatalog } from '../../lib/passport/catalog'
import { nextStamps, type Suggestion } from '../../lib/passport/suggest'
import { dynastyStamp, figureStamp, type StampId } from '../../lib/passport/stamps'

export interface PassportView {
  held: ReadonlySet<StampId>
  dynasties: { have: number; total: number }
  figures: { have: number; total: number }
  badges: BadgeProgress[]
  earnedBadges: number
  nearest: BadgeProgress | null
  next: Suggestion[]
}

export function passportView(c: PassportCatalog, held: ReadonlySet<StampId>): PassportView {
  const badges = evaluateBadges(c, held)
  const list = allDynasties(c)
  return {
    held,
    dynasties: { have: list.filter((d) => held.has(dynastyStamp(d.slug))).length, total: list.length },
    figures: { have: Object.keys(c.figures).filter((s) => held.has(figureStamp(s))).length, total: figureCount(c) },
    badges,
    earnedBadges: badges.filter((b) => b.earned).length,
    nearest: nearestBadge(badges),
    next: nextStamps(c, held, badges),
  }
}
