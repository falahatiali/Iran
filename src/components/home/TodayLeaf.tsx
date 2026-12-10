/* «برگ امروز»: one entry of this day in Iran's history, as its dossier dates it, with its source. Loaded in the
 * browser (the page is the same for everyone and cached); the space is held so nothing jumps. */
import { useEffect, useState } from 'react'
import { dualLabel, tehranToday } from '../../lib/daily/calendar'
import type { DayEntry, OnThisDay } from '../../lib/daily/types'
import { trackEvent } from '../../lib/metrics'
import { todayEntries } from './todayEntries'

const MATCH: Record<OnThisDay['match'], string> = { exact: 'در همین روز', near: 'در همین هفته', month: 'در همین ماه', none: '' }

export function TodayLeaf() {
  const [day, setDay] = useState<{ label: string; data: OnThisDay | null } | null>(null)
  useEffect(() => {
    let live = true
    const t = tehranToday()
    void todayEntries().then((data) => { if (live) setDay({ label: dualLabel(t).jalali, data }) })
    return () => { live = false }
  }, [])
  const e: DayEntry | undefined = day?.data?.entries[0]
  return (
    <section className="hm-leaf" aria-labelledby="hm-leaf-h" data-testid="today-leaf" aria-busy={!day}>
      <p className="hm-kicker"><span id="hm-leaf-h">برگ امروز</span>{day && <span className="hm-leaf-date"> · {day.label}</span>}</p>
      {!day ? <div className="hm-leaf-wait" /> : !e ? (
        <p className="hm-leaf-text">امروز برگی نداریم. <a href="/today">تقویم تاریخ</a> را ببین.</p>
      ) : (
        <>
          <p className="hm-leaf-when">{e.when}{day.data && MATCH[day.data.match] && day.data.match !== 'exact' ? ` (${MATCH[day.data.match]})` : ''}</p>
          <h2 className="hm-leaf-title"><a href={e.href} onClick={() => trackEvent('home_section_click', { section: 'leaf', to: e.href })}>{e.title}</a></h2>
          {e.sources[0] && <p className="hm-leaf-src">منبع: {e.sources[0].url ? <a href={e.sources[0].url} target="_blank" rel="noopener">{e.sources[0].title}</a> : e.sources[0].title}</p>}
          <a className="hm-link" href="/today" onClick={() => trackEvent('home_section_click', { section: 'leaf', to: '/today' })}>همهٔ رویدادهای امروز</a>
        </>
      )}
    </section>
  )
}
