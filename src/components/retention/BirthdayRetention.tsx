/* What follows a birthday's reveal: more ways in, and reasons to come back. Each part is its own component and works
 * for any reader, signed in or not. */
import { useNavigate } from '@tanstack/react-router'
import type { BirthdayDay } from '../../lib/birthday/types'
import { yearPath, type YearQuery } from '../../lib/retention/year'
import { fa } from '../../lib/format'
import { YearPicker } from './YearPicker'
import './retention.css'

function BirthYearCard({ day }: { day: BirthdayDay }) {
  const navigate = useNavigate()
  const known: YearQuery | null = day.birthday.jalali.y != null ? { calendar: 'jalali', year: day.birthday.jalali.y } : null
  return (
    <section className="bd-card rt-year" aria-label="آن سال در تاریخ ایران">
      <p className="bd-kicker">سال تولدت در تاریخ ایران</p>
      {known ? (
        <>
          <h3 className="bd-h3">در سال {fa(known.year)} در ایران چه گذشت؟</h3>
          <p className="bd-text">همهٔ رویدادهای منبع‌دار آن سال، فرمانروایانش و اگر کم بود، نزدیک‌ترین سال‌ها.</p>
          <div className="rt-actions"><a className="bd-btn is-primary" href={yearPath(known)}>سال {fa(known.year)} را ببین</a></div>
        </>
      ) : (
        <>
          <h3 className="bd-h3">سالت را هم بگو</h3>
          <p className="bd-text">سال تولدت را بنویس تا ببینی در آن سال در تاریخ ایران چه گذشت.</p>
          <YearPicker onPick={(q) => void navigate({ to: '/birthday/year', search: { y: q.year, ...(q.calendar === 'gregorian' ? { c: 'g' as const } : {}) } })} />
        </>
      )}
    </section>
  )
}

export function BirthdayRetention({ day }: { day: BirthdayDay }) {
  return (
    <div className="rt-hub" data-testid="retention-hub">
      <div className="rt-hub-grid">
        <BirthYearCard day={day} />
      </div>
    </div>
  )
}
