/* The passport's return hook: «۲ مُهر تا نشان …» with the dynasty that brings it closer. Nothing until mounted;
 * a reader with no stamp yet sees a short invitation (and the catalog is not fetched for them). */
import { useMemo, type ReactNode } from 'react'
import { fa } from '../../lib/format'
import { stampIds } from '../../lib/passport/state'
import type { PassportCatalog } from '../../lib/passport/catalog'
import { Medal } from './Medal'
import { passportView } from './progress'
import { useCatalog, usePassport } from './usePassport'
import './passport.css'

/** `wrap`: classes of a box around the hint (the page's container), drawn only when there is a hint */
export function PassportHint({ catalog: given, where, wrap }: { catalog?: PassportCatalog; where: 'home' | 'passport'; wrap?: string }) {
  const state = usePassport()
  const begun = !!state && Object.keys(state.stamps).length > 0
  // the catalog is only fetched once there is something to show with it
  const catalog = useCatalog(begun, given)
  const view = useMemo(() => (catalog && state ? passportView(catalog, new Set(stampIds(state))) : null), [catalog, state])
  if (!state) return null
  const box = (hint: ReactNode) => (wrap ? <div className={wrap}>{hint}</div> : hint)
  if (!begun) {
    if (where === 'passport') return null
    return box(
      <aside className="pp-hint" data-testid="passport-hint" data-state="invite">
        <Medal glyph="۰" earned={false} size={56} />
        <div className="pp-hint-text">
          <p className="pp-hint-kicker">گذرنامهٔ تاریخ</p>
          <p className="pp-hint-title">هر دودمانی که بخوانی، مُهرش در گذرنامه‌ات می‌خورد.</p>
        </div>
        <a className="pp-btn" href="/passport">گذرنامه‌ات را ببین</a>
      </aside>,
    )
  }
  if (!view) return null
  const near = view.nearest
  const go = view.next[0]
  return box(
    <aside className="pp-hint" data-testid="passport-hint" data-state={near ? 'near' : 'progress'}>
      <Medal glyph={near ? near.badge.glyph : fa(view.earnedBadges)} earned={false} size={56} />
      <div className="pp-hint-text">
        <p className="pp-hint-kicker">{where === 'home' ? 'گذرنامهٔ تاریخ' : 'نزدیک‌ترین نشان'}</p>
        <p className="pp-hint-title">
          {near ? <>{fa(near.need - near.have)} مُهر تا نشان «{near.badge.name}»</> : <>{fa(view.earnedBadges)} نشان گرفته‌ای</>}
        </p>
        {where === 'home' && (
          <p className="pp-hint-sub">
            {fa(view.dynasties.have)} از {fa(view.dynasties.total)} مُهر دودمان‌ها
            {go && <>؛ مُهر بعدی: <a href={`/dynasty/${go.dynasty.slug}`}>{go.dynasty.name}</a></>}
          </p>
        )}
        {where === 'passport' && near && <p className="pp-hint-sub">{near.badge.hint}</p>}
      </div>
      {where === 'home' && <a className="pp-btn" href="/passport">گذرنامه</a>}
    </aside>,
  )
}
