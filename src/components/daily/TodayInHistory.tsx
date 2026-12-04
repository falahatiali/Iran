import { useEffect, useState } from 'react'
import { dualLabel, toJalali, type YMD } from '../../lib/daily/calendar'
import type { DayEntry, OnThisDay } from '../../lib/daily/types'
import { fa } from '../../lib/format'
import { track } from '../../lib/engagement'
import { getOnThisDay } from '../../server/dailyApi'

const KIND = { event: 'رویداد', birth: 'زادروز', death: 'درگذشت' } as const
const MATCH: Record<OnThisDay['match'], string> = {
  exact: 'در چنین روزی',
  near: 'در روزهای نزدیک به امروز',
  month: 'در همین ماه',
  none: '',
}

function yearsAgo(today: YMD, y: number) {
  const n = y < 0 ? today.y - y - 1 : today.y - y
  return n <= 0 ? 'امسال' : `${fa(n.toLocaleString('en-US').replace(/,/g, '٬'))} سال پیش`
}

function yearLabel(e: DayEntry): [string, string | null] {
  if (e.y < 0) return [`${fa(-e.y)} پ.م`, null]
  return [`${fa(e.y)} م`, e.y >= 1600 ? `${fa(toJalali({ y: e.y, m: e.m, d: e.d }).y)} ش` : null]
}

/** «امروز در تاریخ ایران»: what the site's dossiers record for this day, each with its date as written and its sources. */
export function TodayInHistory({ today }: { today: YMD }) {
  const [data, setData] = useState<OnThisDay | null>(null)
  const [failed, setFailed] = useState(false)
  const [all, setAll] = useState(false)
  useEffect(() => {
    let live = true
    setData(null); setFailed(false)
    getOnThisDay({ data: { m: today.m, d: today.d } })
      .then((r) => { if (live) setData(r) })
      .catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [today.m, today.d])
  const label = dualLabel(today)
  const shown = data ? (all ? data.entries : data.entries.slice(0, 4)) : []

  return (
    <article className="daily-card daily-today" aria-labelledby="today-h">
      <header className="daily-today-head">
        <div>
          <p className="daily-kicker">امروز در تاریخ ایران</p>
          <h3 id="today-h" className="daily-date">{label.weekday} {label.jalali}</h3>
          <p className="daily-date-g">{label.gregorian}</p>
        </div>
        <span className="daily-seal" aria-hidden="true">{fa(toJalali(today).d)}</span>
      </header>
      {!data && !failed && <ul className="daily-skeleton" aria-busy="true" aria-label="در حال بارگذاری">{[0, 1, 2].map((i) => <li key={i} />)}</ul>}
      {failed && <p className="daily-muted">رویدادهای امروز بارگذاری نشد. کمی بعد دوباره سر بزنید.</p>}
      {data && (
        <>
          <p className="daily-match">{MATCH[data.match]}</p>
          <ol className="daily-events">
            {shown.map((e) => (
              <li key={e.id} className="daily-event" data-kind={e.kind}>
                <div className="daily-event-year">
                  <span className="daily-year">{yearLabel(e)[0]}</span>
                  {yearLabel(e)[1] && <span className="daily-year-sh">{yearLabel(e)[1]}</span>}
                  <span className="daily-ago">{yearsAgo(today, e.y)}</span>
                </div>
                <div className="daily-event-body">
                  <p className="daily-event-meta"><span className="daily-chip">{KIND[e.kind]}</span> {e.when}</p>
                  <a href={e.href} className="daily-event-title" onClick={() => track('daily_click', { feature: 'today', to: e.href })}>
                    <span className="daily-event-page">{e.page}:</span> {e.title}
                  </a>
                  {e.body && <p className="daily-event-text">{e.body}</p>}
                  <details className="daily-src">
                    <summary>منبع</summary>
                    <ul>{e.sources.map((s, i) => <li key={i}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> : s.title}</li>)}</ul>
                  </details>
                </div>
              </li>
            ))}
          </ol>
          {data.entries.length > 4 && (
            <button type="button" className="daily-more" onClick={() => setAll((v) => !v)} aria-expanded={all}>
              {all ? 'نمایش کمتر' : `همهٔ ${fa(data.entries.length)} مورد`}
            </button>
          )}
          <p className="daily-foot">تاریخ‌ها همان‌گونه آمده‌اند که پرونده‌ها و منابعشان نوشته‌اند؛ تاریخ‌های باستانی به گاه‌شماری منبع است.</p>
        </>
      )}
    </article>
  )
}
