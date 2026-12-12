/* The date converter: a date in any of the three calendars, and the same day in all of them. */
import { useMemo, useState } from 'react'
import { fa } from '../../lib/format'
import { CALENDAR_NAMES, convert, gregorianText, hijriText, jalaliText, MONTH_NAMES, weekdayName, YEAR_LIMITS, type CalendarId, type Day } from '../../lib/almanac/convert'
import { occasionsOn } from '../../lib/almanac/occasions'
import { trackEvent } from '../../lib/metrics'

const CALS: CalendarId[] = ['jalali', 'gregorian', 'hijri']
const LATIN = (s: string) => s.replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[^\d]/g, '')
const keyOf = (cal: CalendarId, d: Day) => (cal === 'jalali' ? d.j : cal === 'gregorian' ? d.g : d.h)

const ERRORS = { year: 'سال را درست بنویس.', month: 'ماه را برگزین.', day: 'این ماه چنین روزی ندارد.', range: 'این تاریخ از دامنهٔ ماشین‌حساب بیرون است.' } as const

function since(a: Day, b: Day): string {
  const n = a.n - b.n
  return n === 0 ? 'امروز' : n > 0 ? `${fa(n)} روز دیگر` : `${fa(-n)} روز پیش`
}

export function Converter({ today }: { today: Day }) {
  const [cal, setCal] = useState<CalendarId>('jalali')
  const [y, setY] = useState(String(today.j.y))
  const [m, setM] = useState(today.j.m)
  const [d, setD] = useState(String(today.j.d))
  const r = useMemo(() => convert(cal, Number(LATIN(y)) || 0, m, Number(LATIN(d)) || 0), [cal, y, m, d])
  const change = (next: CalendarId) => {
    // keep the date on screen: carry the converted day into the new calendar
    const from = r.ok ? r.day : today
    const k = keyOf(next, from)
    setCal(next); setY(String(k.y)); setM(k.m); setD(String(k.d))
    trackEvent('home_section_click', { section: 'almanac-convert', to: next })
  }
  const occ = r.ok ? occasionsOn(r.day) : []
  return (
    <section className="al-conv" aria-labelledby="al-conv-h">
      <p className="al-kicker">ماشین‌حساب تاریخ</p>
      <h3 id="al-conv-h">تبدیل تاریخ</h3>
      <div className="al-seg" role="radiogroup" aria-label="تقویمی که تاریخ را در آن می‌نویسی">
        {CALS.map((c) => <button key={c} type="button" role="radio" aria-checked={cal === c} className={cal === c ? 'is-on' : undefined} onClick={() => change(c)}>{CALENDAR_NAMES[c]}</button>)}
      </div>
      <form className="al-fields" onSubmit={(e) => e.preventDefault()}>
        <label><span>روز</span><input inputMode="numeric" autoComplete="off" maxLength={2} value={d} onChange={(e) => setD(LATIN(e.target.value))} aria-invalid={!r.ok && r.error === 'day'} /></label>
        <label><span>ماه</span>
          <select value={m} onChange={(e) => setM(Number(e.target.value))}>
            {MONTH_NAMES[cal].map((n, i) => <option key={n} value={i + 1}>{n}</option>)}
          </select>
        </label>
        <label><span>سال</span><input inputMode="numeric" autoComplete="off" maxLength={4} value={y} onChange={(e) => setY(LATIN(e.target.value))} aria-invalid={!r.ok && r.error === 'year'} /></label>
      </form>
      {r.ok ? (
        <div className="al-result" aria-live="polite">
          <p className="al-result-day">{weekdayName(r.day)} · {since(r.day, today)}</p>
          <dl>
            {CALS.map((c) => (
              <div key={c} className={c === cal ? 'is-in' : undefined}>
                <dt>{CALENDAR_NAMES[c]}</dt>
                <dd>{c === 'jalali' ? jalaliText(r.day.j) : c === 'gregorian' ? gregorianText(r.day.g) : hijriText(r.day.h)}{c === 'hijri' && !r.day.hExact ? ' *' : ''}</dd>
              </div>
            ))}
          </dl>
          {occ.length > 0 && <p className="al-result-occ">{occ.slice(0, 2).map((o) => o.title).join('، ')}</p>}
          {!r.day.hExact && <p className="al-fine">* تاریخ قمری این روز تخمینی است و ممکن است یک روز جابه‌جا باشد.</p>}
        </div>
      ) : <p className="al-error" role="alert">{ERRORS[r.error]}{r.error === 'year' ? ` (از ${fa(YEAR_LIMITS[cal][0])} تا ${fa(YEAR_LIMITS[cal][1])})` : ''}</p>}
      <button type="button" className="al-link-btn" onClick={() => { setCal('jalali'); setY(String(today.j.y)); setM(today.j.m); setD(String(today.j.d)) }}>امروز</button>
    </section>
  )
}

