/* The exact moment of birth, when the reader gave a year and a time: the instant in Tehran (and in the zone the time
 * was given in), minutes lived, and whether the sun was up in Tehran. Computed on the device (./lib/birthday/moment). */
import { useEffect, useState } from 'react'
import { dayOrNight, IRAN_TZ, minutesLived, parseBirthTime, wallTime, zonedInstant } from '../../lib/birthday/moment'
import type { ResolvedBirthday } from '../../lib/birthday/date'
import { fa } from '../../lib/format'

const hm = (u: number, tz: string) => { const w = wallTime(u, tz); return fa(`${String(w.h).padStart(2, '0')}:${String(w.min).padStart(2, '0')}`) }
const big = (n: number) => n.toLocaleString('fa-IR')

export function MomentCard({ birthday, time, tz }: { birthday: ResolvedBirthday; time?: string | null; tz?: string | null }) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(t) }, [])
  const t = parseBirthTime(time)
  const g = birthday.gregorian
  if (!t || g.y == null) return null
  const zone = tz || IRAN_TZ
  const m = zonedInstant({ y: g.y, m: g.m, d: g.d }, t, zone)
  const sun = dayOrNight(m.utc, { y: g.y, m: g.m, d: g.d })
  const lived = now != null ? minutesLived(m.utc, now) : null
  const off = m.offsetMin
  const offText = `UTC${off >= 0 ? '+' : '−'}${Math.floor(Math.abs(off) / 60)}:${String(Math.abs(off) % 60).padStart(2, '0')}`
  return (
    <section className="bd-card bd-moment" aria-label="لحظهٔ تولد">
      <p className="bd-kicker">لحظهٔ تولد</p>
      <div className="bd-moment-grid">
        <div className="bd-moment-clock" aria-hidden="true">{sun ? (sun.day ? '☀' : '☾') : '◷'}</div>
        <div>
          <h3 className="bd-h3">ساعت {hm(m.utc, IRAN_TZ)} به وقت تهران{zone !== IRAN_TZ && <> · {hm(m.utc, zone)} به وقت {zone === 'UTC' ? 'جهانی' : zone}</>}</h3>
          <p className="bd-text">
            {sun && (sun.day ? 'روز بود؛ خورشید بر آسمان تهران' : 'شب بود؛ خورشید زیر افق تهران')}
            {sun && ` (طلوع ${hm(sun.sunrise, IRAN_TZ)}، غروب ${hm(sun.sunset, IRAN_TZ)})`}
            {` · اختلاف با گرینویچ ${fa(offText)}`}{off === 270 && zone === IRAN_TZ ? '، ساعت تابستانی آن سال‌ها' : ''}.
          </p>
          {m.gap && <p className="bd-hint">در آن شب ساعت‌ها یک ساعت جلو کشیده شد و این ساعت در تقویم آن سال نبود؛ همان لحظه را ساعت‌ها یک ساعت جلوتر نشان می‌دادند.</p>}
          {m.ambiguous && <p className="bd-hint">در آن شب ساعت‌ها یک ساعت عقب کشیده شد و این ساعت دو بار آمد؛ بار نخست حساب شده است.</p>}
        </div>
      </div>
      {lived != null && (
        <ul className="bd-stats bd-moment-stats">
          <li><b>{big(lived)}</b><span>دقیقه زندگی</span><small>تا همین حالا</small></li>
          <li><b>{big(Math.floor(lived / 60))}</b><span>ساعت زندگی</span><small>{fa(Math.floor(lived / 525_960))} سال ستاره‌ای خورشید</small></li>
        </ul>
      )}
    </section>
  )
}
