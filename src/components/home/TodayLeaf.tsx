/* «برگ امروز» on the home page: the lead of today's leaf (/today), with its date as the source gives it and its
 * first source. Loaded in the browser (the page is the same for everyone and cached); the space is held so nothing jumps. */
import { useEffect, useState } from 'react'
import { dualLabel, tehranToday, toJalali } from '../../lib/daily/calendar'
import { keyOf } from '../../lib/birthday/date'
import type { Leaf } from '../../lib/today/types'
import { trackEvent } from '../../lib/metrics'
import { getLeaf } from '../../server/todayApi'

export function TodayLeaf() {
  const [day, setDay] = useState<{ label: string; leaf: Leaf | null } | null>(null)
  useEffect(() => {
    let live = true
    const t = tehranToday()
    void getLeaf({ data: { key: keyOf(toJalali(t)) } }).catch(() => null).then((leaf) => { if (live) setDay({ label: dualLabel(t).jalali, leaf }) })
    return () => { live = false }
  }, [])
  const l = day?.leaf?.lead
  const go = () => trackEvent('home_section_click', { section: 'leaf', to: '/today' })
  return (
    <section className="hm-leaf" aria-labelledby="hm-leaf-h" data-testid="today-leaf" aria-busy={!day}>
      <p className="hm-kicker"><span id="hm-leaf-h">برگ امروز</span>{day && <span className="hm-leaf-date"> · {day.label}</span>}</p>
      {!day ? <div className="hm-leaf-wait" /> : !l ? (
        <p className="hm-leaf-text">برگ امروز بارگذاری نشد. <a href="/today">برگ امروز</a> را باز کن.</p>
      ) : (
        <>
          <p className="hm-leaf-when">در همین روز، {l.date}</p>
          <h2 className="hm-leaf-title"><a href="/today" onClick={go}>{l.title}</a></h2>
          {l.sources[0] && <p className="hm-leaf-src">منبع: {l.sources[0].url ? <a href={l.sources[0].url} target="_blank" rel="noopener">{l.sources[0].title}</a> : l.sources[0].title}</p>}
          <a className="hm-link" href="/today" onClick={go}>برگ امروز را باز کن</a>
        </>
      )}
    </section>
  )
}
