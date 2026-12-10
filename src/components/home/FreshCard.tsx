/* «تازه از آخرین بازدید تو»: only what is really new: the riddles published since the last visit, and this day's
 * entries in the site's history (the site keeps no "added on" dates, so nothing else is claimed as new). */
import { useEffect, useState } from 'react'
import { puzzleNumber } from '../../lib/chistan/game'
import { fa } from '../../lib/format'
import { daysBetween } from '../../lib/home/localDay'
import type { DayEntry } from '../../lib/daily/types'
import { trackEvent } from '../../lib/metrics'
import { todayEntries } from './todayEntries'

export function FreshCard({ previous, today }: { previous: string | null; today: string }) {
  const [entries, setEntries] = useState<DayEntry[] | null>(null)
  useEffect(() => {
    let live = true
    void todayEntries().then((d) => { if (live) setEntries(d && d.match === 'exact' ? d.entries.slice(1, 3) : []) })
    return () => { live = false }
  }, [])
  const gap = previous ? daysBetween(previous, today) : 0
  // one riddle a day since the game began: the days after the last visit, today's included
  const riddles = gap > 1 ? Math.max(0, Math.min(gap, puzzleNumber(today))) : 0
  const click = (to: string) => () => trackEvent('home_section_click', { section: 'fresh', to })
  return (
    <article className="hm-card hm-fresh" aria-labelledby="hm-fresh-h" data-testid="fresh-card">
      <p className="hm-kicker" id="hm-fresh-h">تازه از آخرین بازدید تو</p>
      {entries === null ? <div className="hm-card-wait" aria-busy="true" /> : (
        <ul className="hm-fresh-list">
          {riddles > 0 && <li><a href="/chistan#ch-arch-h" onClick={click('/chistan')}>{fa(riddles)} چیستان تازه از آخرین سفرت</a></li>}
          {entries.map((e) => <li key={e.id}><a href={e.href} onClick={click(e.href)}><span className="hm-small">{e.when}</span> {e.title}</a></li>)}
          {riddles === 0 && entries.length === 0 && <li><a href="/today" onClick={click('/today')}>تقویم امروز در تاریخ ایران</a></li>}
        </ul>
      )}
    </article>
  )
}
