/* The birthday picker: calendar, month, day and an optional year. Big tap targets, mobile first, no free-text date. */
import { useEffect, useId, useState } from 'react'
import { MONTHS, GREGORIAN_MONTHS } from '../../data/festivals/calendar'
import { daysIn, MIN_YEAR, type BirthCalendar, type BirthdayInput } from '../../lib/birthday/date'
import { fa } from '../../lib/format'
import { IRAN_TZ, parseBirthTime } from '../../lib/birthday/moment'

const SEASON_GLYPH = ['❀', '❀', '❀', '☀', '☀', '☀', '❦', '❦', '❦', '❄', '❄', '❄'] as const
const latin = (s: string) => s.replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))

export interface BirthdayFormProps {
  initial?: Partial<BirthdayInput>
  busy?: boolean
  /** the native main button does the submitting inside Telegram */
  hideSubmit?: boolean
  onPick?: () => void
  onChange?: (v: BirthdayInput | null) => void
  onSubmit: (v: BirthdayInput) => void
}

export function BirthdayForm({ initial, busy = false, hideSubmit = false, onPick, onChange, onSubmit }: BirthdayFormProps) {
  const id = useId()
  const [calendar, setCalendar] = useState<BirthCalendar>(initial?.calendar ?? 'jalali')
  const [m, setM] = useState<number | null>(initial?.m ?? null)
  const [d, setD] = useState<number | null>(initial?.d ?? null)
  const [yearText, setYearText] = useState(initial?.y ? fa(initial.y) : '')
  const [timeText, setTimeText] = useState(initial?.time ?? '')
  const [tz, setTz] = useState(initial?.tz ?? IRAN_TZ)
  const [error, setError] = useState('')
  // the device's zone is known only in the browser (the server's would not match on hydration)
  const [deviceTz, setDeviceTz] = useState(IRAN_TZ)
  useEffect(() => { try { setDeviceTz(Intl.DateTimeFormat().resolvedOptions().timeZone || IRAN_TZ) } catch { /* keep Iran */ } }, [])
  const time = parseBirthTime(timeText) ? timeText : null
  const moment = (t: string | null = time, z = tz) => (t ? { time: t, tz: z } : {})

  const yearNum = yearText.trim() ? Number(latin(yearText.trim())) : null
  const yearOk = yearNum === null || (Number.isInteger(yearNum) && yearNum >= MIN_YEAR[calendar] && yearNum <= (calendar === 'jalali' ? 1500 : 2100))
  const max = m ? daysIn(calendar, m, yearOk ? yearNum : null) : 31
  const names = calendar === 'jalali' ? MONTHS : GREGORIAN_MONTHS
  const value: BirthdayInput | null = m && d && d <= max && yearOk ? { calendar, m, d, y: yearNum, ...moment() } : null

  const emit = (next: { calendar?: BirthCalendar; m?: number | null; d?: number | null; yearText?: string; time?: string | null; tz?: string }) => {
    const c = next.calendar ?? calendar
    const mm = next.m !== undefined ? next.m : m
    const dd = next.d !== undefined ? next.d : d
    const yt = next.yearText ?? yearText
    const yn = yt.trim() ? Number(latin(yt.trim())) : null
    const ok = yn === null || (Number.isInteger(yn) && yn >= MIN_YEAR[c])
    const t = next.time !== undefined ? next.time : time
    onChange?.(mm && dd && dd <= daysIn(c, mm, ok ? yn : null) && ok ? { calendar: c, m: mm, d: dd, y: yn, ...moment(t, next.tz ?? tz) } : null)
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!m) return setError('ماه زادروزت را برگزین.')
    if (!d || d > max) return setError('روز زادروزت را برگزین.')
    if (!yearOk) return setError(calendar === 'jalali' ? `سال را خورشیدی بنویس، مثلاً ${fa(1370)}؛ یا خالی بگذار.` : `سال را میلادی بنویس، مثلاً ${fa(1991)}؛ یا خالی بگذار.`)
    setError('')
    if (timeText && !time) return setError('ساعت را مانند ۰۸:۳۰ بنویس؛ یا خالی بگذار.')
    onSubmit({ calendar, m, d, y: yearNum, ...moment() })
  }

  return (
    <form className="bd-form" onSubmit={submit} noValidate aria-describedby={`${id}-privacy`}>
      <div className="bd-cal" role="radiogroup" aria-label="گاه‌شماری">
        {(['jalali', 'gregorian'] as const).map((c) => (
          <button key={c} type="button" role="radio" aria-checked={calendar === c} className={`bd-cal-btn ${calendar === c ? 'is-on' : ''}`}
            onClick={() => { setCalendar(c); setM(null); setD(null); setYearText(''); onPick?.(); emit({ calendar: c, m: null, d: null, yearText: '' }) }}>
            {c === 'jalali' ? 'خورشیدی' : 'میلادی'}
          </button>
        ))}
      </div>

      <fieldset className="bd-field">
        <legend className="bd-legend"><span className="bd-step">{fa(1)}</span> ماه</legend>
        <div className="bd-months">
          {names.map((name, i) => (
            <button key={name} type="button" className={`bd-month ${m === i + 1 ? 'is-on' : ''}`} aria-pressed={m === i + 1}
              onClick={() => { setM(i + 1); const dd = d && d > daysIn(calendar, i + 1) ? null : d; setD(dd); onPick?.(); emit({ m: i + 1, d: dd }) }}>
              {calendar === 'jalali' && <span className="bd-month-glyph" aria-hidden="true">{SEASON_GLYPH[i]}</span>}
              <span>{name}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="bd-field" disabled={!m}>
        <legend className="bd-legend"><span className="bd-step">{fa(2)}</span> روز</legend>
        <div className="bd-days">
          {Array.from({ length: 31 }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" className={`bd-day ${d === n ? 'is-on' : ''}`} aria-pressed={d === n} disabled={!m || n > max}
              aria-label={m ? `${fa(n)} ${names[m - 1]}` : fa(n)}
              onClick={() => { setD(n); onPick?.(); emit({ d: n }) }}>
              {fa(n)}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="bd-field">
        <label className="bd-legend" htmlFor={`${id}-year`}><span className="bd-step">{fa(3)}</span> سال <span className="bd-optional">(اختیاری)</span></label>
        <input id={`${id}-year`} className="bd-year" inputMode="numeric" autoComplete="bday-year" dir="ltr" maxLength={4}
          placeholder={calendar === 'jalali' ? `مثلاً ${fa(1370)}` : `مثلاً ${fa(1991)}`} value={yearText}
          aria-invalid={!yearOk} onChange={(e) => { const v = e.target.value.replace(/[^\d۰-۹٠-٩]/g, ''); setYearText(v); emit({ yearText: v }) }} />
        <p className="bd-hint">با سال، سن خورشیدی‌ات و فرمانروایان سال تولدت را هم می‌بینی. سال در پیوند هم‌رسانی نمی‌آید.</p>
      </div>

      <div className="bd-field bd-time-field">
        <label className="bd-legend" htmlFor={`${id}-time`}><span className="bd-step">{fa(4)}</span> ساعت تولد <span className="bd-optional">(اختیاری)</span></label>
        <div className="bd-time-row">
          <input id={`${id}-time`} className="bd-time" type="time" step={60} dir="ltr" value={timeText}
            onChange={(e) => { setTimeText(e.target.value); emit({ time: parseBirthTime(e.target.value) ? e.target.value : null }) }} />
          <select className="bd-tz" aria-label="منطقهٔ زمانی ساعت تولد" value={tz} onChange={(e) => { setTz(e.target.value); emit({ tz: e.target.value }) }}>
            <option value={IRAN_TZ}>به وقت ایران</option>
            {deviceTz !== IRAN_TZ && <option value={deviceTz}>به وقت دستگاهت ({deviceTz})</option>}
            <option value="UTC">به وقت جهانی (UTC)</option>
          </select>
        </div>
        <p className="bd-hint">با سال و ساعت، لحظهٔ دقیق تولدت، دقیقه‌های زندگی و روز یا شب بودنش را هم می‌بینی (ساعت تابستانی سال‌های پیش هم حساب می‌شود).</p>
      </div>

      {error && <p className="bd-error" role="alert">{error}</p>}
      {!hideSubmit && (
        <button type="submit" className="bd-submit" disabled={busy || !value}>
          <span>{busy ? 'در حال گشودن برگ تاریخ…' : 'ببین در تاریخ چه گذشته'}</span>
        </button>
      )}
      <p id={`${id}-privacy`} className="bd-privacy">🔒 تاریخ واردشده و اطلاعات دستگاه، بی‌نام، برای آمار سایت ثبت می‌شود.</p>
    </form>
  )
}
