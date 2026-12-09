/* A year and its calendar: the one input of «سال تولدت در تاریخ ایران». Persian digits are fine. */
import { useState } from 'react'
import { MIN_YEAR, type BirthCalendar } from '../../lib/birthday/date'
import { latinDigits } from '../../lib/retention/digits'
import type { YearQuery } from '../../lib/retention/year'
import { fa } from '../../lib/format'

export function YearPicker({ initial, onPick, label = 'ببین آن سال چه گذشت' }: { initial?: YearQuery | null; onPick: (q: YearQuery) => void; label?: string }) {
  const [calendar, setCalendar] = useState<BirthCalendar>(initial?.calendar ?? 'jalali')
  const [text, setText] = useState(initial ? fa(initial.year) : '')
  const [error, setError] = useState('')
  const year = Number(latinDigits(text.trim()))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!Number.isInteger(year) || year < MIN_YEAR[calendar] || year > (calendar === 'jalali' ? 1500 : 2100)) {
      setError(calendar === 'jalali' ? `سال را خورشیدی بنویس، مثلاً ${fa(1365)}.` : `سال را میلادی بنویس، مثلاً ${fa(1986)}.`)
      return
    }
    setError('')
    onPick({ calendar, year })
  }

  return (
    <form className="rt-year-form" onSubmit={submit} noValidate>
      <div className="bd-cal" role="radiogroup" aria-label="گاه‌شماری سال">
        {(['jalali', 'gregorian'] as const).map((c) => (
          <button key={c} type="button" role="radio" aria-checked={calendar === c} className={`bd-cal-btn${calendar === c ? ' is-on' : ''}`} onClick={() => setCalendar(c)}>
            {c === 'jalali' ? 'خورشیدی' : 'میلادی'}
          </button>
        ))}
      </div>
      <input className="bd-year" inputMode="numeric" dir="ltr" maxLength={4} aria-label="سال تولد" placeholder={calendar === 'jalali' ? fa(1365) : fa(1986)}
        value={text} onChange={(e) => setText(e.target.value)} />
      {error && <p className="bd-error" role="alert">{error}</p>}
      <button type="submit" className="bd-btn is-primary">{label}</button>
    </form>
  )
}
