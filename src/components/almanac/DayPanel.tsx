/* One day opened: its three dates, its name in the ancient Iranian calendar, its occasions with where each comes from,
 * and what the site's sourced dossiers say happened on this day of the year. */
import { useEffect, useState } from 'react'
import { gregorianText, hijriText, jalaliText, weekdayName, type Day } from '../../lib/almanac/convert'
import { ancientDay } from '../../lib/birthday/ancientDay'
import { KIND_LABEL, OCCASION_SOURCES, occasionsOn, type Occasion } from '../../lib/almanac/occasions'
import type { DayEntry } from '../../lib/daily/types'
import { getOnThisDay } from '../../server/dailyApi'
import { trackEvent } from '../../lib/metrics'

const history = new Map<string, Promise<DayEntry[]>>()
function historyOf(m: number, d: number): Promise<DayEntry[]> {
  const key = `${m}-${d}`
  let p = history.get(key)
  if (!p) { p = getOnThisDay({ data: { m, d } }).then((r) => r.entries.filter((e) => e.exactDay).slice(0, 3)).catch(() => []); history.set(key, p) }
  return p
}

function Row({ o }: { o: Occasion }) {
  const src = OCCASION_SOURCES[o.src]
  return (
    <li className={`al-occ k-${o.kind}`}>
      <span className="al-occ-kind">{o.holiday ? 'تعطیل' : KIND_LABEL[o.kind]}</span>
      <span className="al-occ-title">{o.href ? <a href={o.href} onClick={() => trackEvent('home_section_click', { section: 'almanac', to: o.href! })}>{o.title}</a> : o.title}</span>
      {o.sub && <span className="al-occ-sub">{o.sub}</span>}
      <span className="al-occ-src">{src.url ? <a href={src.url} target="_blank" rel="noopener">{src.label}</a> : src.label}</span>
    </li>
  )
}

export function DayPanel({ day, isToday }: { day: Day; isToday: boolean }) {
  const occ = occasionsOn(day)
  const old = ancientDay(day.j.m, day.j.d)
  const [entries, setEntries] = useState<DayEntry[] | null>(null)
  useEffect(() => {
    let live = true
    setEntries(null)
    void historyOf(day.g.m, day.g.d).then((e) => { if (live) setEntries(e) })
    return () => { live = false }
  }, [day.g.m, day.g.d])
  const off = day.weekday === 6 || occ.some((o) => o.holiday)
  return (
    <section className="al-panel" aria-labelledby="al-panel-h" aria-live="polite">
      <header>
        <p className="al-kicker">{isToday ? 'امروز' : 'روز برگزیدهٔ تو'}{off && <span className="al-off"> · {day.weekday === 6 && !occ.some((o) => o.holiday) ? 'جمعه' : 'تعطیل'}</span>}</p>
        <h3 id="al-panel-h">{weekdayName(day)} {jalaliText(day.j)}</h3>
        <p className="al-panel-dates">{gregorianText(day.g)} · {hijriText(day.h)}</p>
        {old.named && <p className="al-ancient" title={old.meaning}>در گاه‌شماری باستانی: <b>{old.rooz}</b>{old.feast ? ' (جشن ماهانه)' : ''}، {old.meaning}</p>}
      </header>
      {occ.length ? <ul className="al-occs">{occ.map((o) => <Row key={o.id} o={o} />)}</ul> : <p className="al-none">برای این روز مناسبت رسمی ثبت نشده است.</p>}
      <div className="al-hist">
        <p className="al-kicker">در چنین روزی در تاریخ ایران</p>
        {entries === null ? <div className="al-skel al-skel-s" /> : entries.length ? (
          <ul>
            {entries.map((e) => (
              <li key={e.id}>
                <span className="al-h-when">{e.when}</span>
                <a href={e.href} onClick={() => trackEvent('home_section_click', { section: 'almanac', to: e.href })}>{e.title}</a>
                {e.sources[0] && <span className="al-occ-src">منبع: {e.sources[0].title}</span>}
              </li>
            ))}
          </ul>
        ) : <p className="al-none">برای این روز رویداد منبع‌دار با روز دقیق نداریم. <a href="/today">رویدادهای نزدیک را ببین</a>.</p>}
        <a className="al-more" href="/today">همهٔ رویدادهای امروز</a>
      </div>
    </section>
  )
}
