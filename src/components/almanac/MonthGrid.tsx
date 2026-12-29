/* The month: a Saturday-first grid of the solar month, each day carrying its Gregorian and lunar number, a dot for
 * its occasions (red for a day off), and arrow-key movement. Days are the almanac's own (lib/almanac). */
import { useEffect, useMemo, useRef } from 'react'
import { fa } from '../../lib/format'
import { dayFromNumber, gregorianText, hijriText, jalaliText, weekdayName, WEEK_SHORT, type Day } from '../../lib/almanac/convert'
import { monthDays } from '../../lib/almanac/occasions'
import { HIJRI_MONTHS } from '../../lib/almanac/hijri'
import { GREGORIAN_MONTHS_FA, JALALI_MONTHS } from '../../lib/daily/calendar'

export interface View { y: number; m: number }
export const MIN_YEAR = 1200, MAX_YEAR = 1600

export const stepMonth = (v: View, by: number): View => {
  const i = v.y * 12 + (v.m - 1) + by
  return { y: Math.min(MAX_YEAR, Math.max(MIN_YEAR, Math.floor(i / 12))), m: ((i % 12) + 12) % 12 + 1 }
}

/** «نوامبر – دسامبر ۲۰۲۶» */
function span(names: readonly string[], a: { y: number; m: number }, b: { y: number; m: number }) {
  if (a.y === b.y && a.m === b.m) return `${names[a.m - 1]} ${fa(a.y)}`
  return a.y === b.y ? `${names[a.m - 1]} – ${names[b.m - 1]} ${fa(a.y)}` : `${names[a.m - 1]} ${fa(a.y)} – ${names[b.m - 1]} ${fa(b.y)}`
}

export function MonthGrid({ view, onView, selected, onSelect, today }: { view: View; onView: (v: View) => void; selected: Day; onSelect: (d: Day) => void; today: Day | null }) {
  const days = useMemo(() => monthDays(view.y, view.m), [view.y, view.m])
  const lead = days[0].day.weekday
  const first = days[0].day, last = days[days.length - 1].day
  const focusN = useRef<number | null>(null)
  useEffect(() => {
    if (focusN.current === null) return
    document.querySelector<HTMLButtonElement>(`[data-al-n="${focusN.current}"]`)?.focus()
    focusN.current = null
  })
  const inView = (d: Day) => d.j.y === view.y && d.j.m === view.m
  const go = (n: number) => { const d = dayFromNumber(n); focusN.current = n; onSelect(d); if (!inView(d)) onView({ y: d.j.y, m: d.j.m }) }
  const onKey = (e: React.KeyboardEvent) => {
    // the grid reads right to left: the right arrow is the day before
    const by = ({ ArrowRight: -1, ArrowLeft: 1, ArrowUp: -7, ArrowDown: 7 } as Record<string, number>)[e.key]
    if (by === undefined) return
    e.preventDefault()
    go(selected.n + by)
  }
  const tabStop = inView(selected) ? selected.n : days[0].day.n
  return (
    <section className="al-month" aria-label="تقویم ماه">
      <header className="al-month-head">
        <div className="al-nav">
          <button type="button" className="al-nav-btn" aria-label="سال قبل" onClick={() => onView(stepMonth(view, -12))}>«</button>
          <button type="button" className="al-nav-btn" aria-label="ماه قبل" onClick={() => onView(stepMonth(view, -1))}>‹</button>
        </div>
        <div className="al-month-title" aria-live="polite">
          <h3>{JALALI_MONTHS[view.m - 1]} {fa(view.y)}</h3>
          <p>{span(GREGORIAN_MONTHS_FA, first.g, last.g)}</p>
          <p>{span(HIJRI_MONTHS, first.h, last.h)}</p>
        </div>
        <div className="al-nav">
          <button type="button" className="al-nav-btn" aria-label="ماه بعد" onClick={() => onView(stepMonth(view, 1))}>›</button>
          <button type="button" className="al-nav-btn" aria-label="سال بعد" onClick={() => onView(stepMonth(view, 12))}>»</button>
        </div>
      </header>
      <div className="al-grid" role="grid" aria-label={`${JALALI_MONTHS[view.m - 1]} ${fa(view.y)}`} onKeyDown={onKey}>
        <div role="row" className="al-week">
          {WEEK_SHORT.map((w, i) => <span key={w} role="columnheader" className={i === 6 ? 'is-fri' : undefined}>{w}</span>)}
        </div>
        <div className="al-days">
          {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} className="al-blank" aria-hidden="true" />)}
          {days.map(({ day, occasions, off }) => {
            const isToday = today?.n === day.n
            const isSel = selected.n === day.n
            return (
              <button key={day.n} type="button" role="gridcell" data-al-n={day.n} tabIndex={tabStop === day.n ? 0 : -1}
                className={`al-day${off ? ' is-off' : ''}${isToday ? ' is-today' : ''}${isSel ? ' is-sel' : ''}${occasions.length ? ' has-occ' : ''}`}
                aria-selected={isSel} aria-current={isToday ? 'date' : undefined}
                aria-label={`${weekdayName(day)} ${jalaliText(day.j)}، ${gregorianText(day.g)}، ${hijriText(day.h)}${occasions.length ? `؛ ${occasions.map((o) => o.title).join('، ')}` : ''}`}
                onClick={() => onSelect(day)}>
                <b>{fa(day.j.d)}</b>
                <i className="al-g">{fa(day.g.d)}</i>
                <i className="al-h">{fa(day.h.d)}</i>
                {occasions.length > 0 && <span className="al-dot" aria-hidden="true" />}
              </button>
            )
          })}
        </div>
      </div>
      <ul className="al-list" aria-label={`مناسبت‌های ${JALALI_MONTHS[view.m - 1]}`}>
        {days.filter((x) => x.occasions.length).map(({ day, occasions }) => (
          <li key={day.n} className="al-list-day">
            <button type="button" className="al-list-d" onClick={() => onSelect(day)} aria-label={`${fa(day.j.d)} ${JALALI_MONTHS[view.m - 1]}`}>{fa(day.j.d)} {JALALI_MONTHS[view.m - 1]}</button>
            <ul>
              {occasions.map((o) => (
                <li key={o.id} className={o.holiday ? 'is-off' : undefined}>{o.title}</li>
              ))}
            </ul>
            <span className="al-list-alt">[{fa(day.h.d)} {HIJRI_MONTHS[day.h.m - 1]} · {fa(day.g.d)} {GREGORIAN_MONTHS_FA[day.g.m - 1]}]</span>
          </li>
        ))}
      </ul>
      <button type="button" className="al-today-btn" disabled={!today} onClick={() => { if (today) { onSelect(today); onView({ y: today.j.y, m: today.j.m }) } }}>برو به امروز</button>
    </section>
  )
}
