/* What follows a birthday's reveal: more ways in, and reasons to come back. Each part is its own component and works
 * for any reader, signed in or not. */
import { useNavigate } from '@tanstack/react-router'
import type { BirthdayDay } from '../../lib/birthday/types'
import { yearPath, type YearQuery } from '../../lib/retention/year'
import { fa } from '../../lib/format'
import { YearPicker } from './YearPicker'
import { TwinList } from './TwinList'
import { useServerRead } from './useServerRead'
import { CountdownCard } from './CountdownCard'
import { ReminderCard } from './ReminderCard'
import { twinPath } from '../../lib/retention/twin'
import { getTwins } from '../../server/retentionApi'
import { comparePath } from '../../lib/retention/compare'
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

function TwinCard({ day }: { day: BirthdayDay }) {
  const data = useServerRead(() => getTwins({ data: { key: day.birthday.key } }), [day.birthday.key])
  if (!data?.twins.length) return null
  const near = data.twins.every((t) => t.match === 'near')
  return (
    <section className="bd-card rt-twin-card" aria-label="هم‌زادروز تو">
      <p className="bd-kicker">{near ? 'نزدیک‌ترین هم‌زادروزها' : 'هم‌زادروز تو'}</p>
      <h3 className="bd-h3">{near ? 'چه کسانی نزدیک زادروزت به دنیا آمدند' : `تو با ${data.twins[0].name} هم‌زادروزی`}</h3>
      <TwinList twins={data.twins} limit={2} />
      <div className="rt-actions"><a className="bd-btn is-primary" href={twinPath(data.key)}>همه و کارت هم‌رسانی</a></div>
    </section>
  )
}

function CompareCta({ day }: { day: BirthdayDay }) {
  const me = { name: 'من', m: day.birthday.jalali.m, d: day.birthday.jalali.d }
  return (
    <section className="bd-card" aria-label="تولدهای ما">
      <p className="bd-kicker">با دوستان و خانواده</p>
      <h3 className="bd-h3">تولدهای ما در تاریخ ایران</h3>
      <p className="bd-text">زادروزت را کنار زادروز دوستان و خانواده‌ات بگذار و پیوندش را برایشان بفرست.</p>
      <div className="rt-actions"><a className="bd-btn is-primary" href={comparePath([me])}>کنار هم بگذار</a></div>
    </section>
  )
}

function QuizTeaser() {
  return (
    <section className="bd-card" aria-label="آزمونک روز">
      <p className="bd-kicker">هر روز یک پرسش</p>
      <h3 className="bd-h3">آزمونک روز</h3>
      <p className="bd-text">یک رویداد منبع‌دار از تاریخ ایران، چهار سال؛ درست را حدس بزن و روزهای پیاپی‌ات را نگه دار.</p>
      <div className="rt-actions"><a className="bd-btn is-primary" href="/quiz">بازی امروز</a></div>
    </section>
  )
}

function NameTeaser() {
  return (
    <section className="bd-card" aria-label="نام تو در تاریخ">
      <p className="bd-kicker">نامی که سه هزار سال راه آمده</p>
      <h3 className="bd-h3">نام تو در تاریخ</h3>
      <p className="bd-text">معنا و ریشهٔ نامت، صورت میخی یا پهلوی‌اش آن‌جا که گواهی دارد، جایش در شاهنامه و هم‌نام‌هایت در تاریخ ایران؛ با منبع.</p>
      <div className="rt-actions"><a className="bd-btn is-primary" href="/name">نامت را بنویس</a></div>
    </section>
  )
}

export function BirthdayRetention({ day }: { day: BirthdayDay }) {
  return (
    <div className="rt-hub" data-testid="retention-hub">
      <div className="rt-hub-grid">
        <CountdownCard day={day} />
        <ReminderCard kind="birthday" m={day.birthday.jalali.m} d={day.birthday.jalali.d} />
        <TwinCard day={day} />
        <BirthYearCard day={day} />
        <CompareCta day={day} />
        <QuizTeaser />
        <NameTeaser />
        <ReminderCard kind="daily" />
      </div>
    </div>
  )
}
