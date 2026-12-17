/* /birthday/year: pick a year (Solar Hijri or Gregorian) and see what the site's sources hold for it. */
import { useNavigate } from '@tanstack/react-router'
import type { YearInHistory, YearQuery } from '../../lib/retention/year'
import { BirthdayHero } from '../birthday/BirthdayHero'
import { YearInHistoryView } from './YearInHistoryView'
import { YearPicker } from './YearPicker'
import '../birthday/birthday.css'
import './retention.css'

export function BirthYearPage({ query, data }: { query: YearQuery | null; data: YearInHistory | null }) {
  const navigate = useNavigate()
  const pick = (q: YearQuery) => void navigate({ to: '/birthday/year', search: { y: q.year, ...(q.calendar === 'gregorian' ? { c: 'g' as const } : {}) } })
  return (
    <div className="bd-root">
      <div className="bd-sky" aria-hidden="true" />
      <BirthdayHero title="سال تولدت در تاریخ ایران" lead="سال تولدت را بنویس، خورشیدی یا میلادی، تا ببینی در داده‌های منبع‌دار این سایت از آن سال چه آمده و چه کسی فرمان می‌راند. اگر از خود آن سال چیزی نباشد، نزدیک‌ترین سال‌ها را می‌بینی؛ هیچ رویدادی ساختگی نیست." />
      <div className="bd-form-card">
        <YearPicker key={query ? `${query.calendar}-${query.year}` : 'none'} initial={query} onPick={pick} />
      </div>
      {query && !data && <p className="bd-error" role="alert">این سال در بازهٔ پذیرفتنی نیست.</p>}
      {data && <YearInHistoryView data={data} />}
      {data && <p className="bd-life-door"><a href={`/life/${data.calendar === 'gregorian' ? `${data.year}g` : data.year}`}>از این سال تا امروز چه گذشت؟ خط زندگی‌ات را کنار تاریخ ایران ببین</a></p>}
    </div>
  )
}
