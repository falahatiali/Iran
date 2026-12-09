/* The reveal: everything the site's sourced data holds for a birthday, section by section. Every line here is read
 * from the data with its sources; this file only arranges it. The age block uses the reader's own clock. */
import { Link } from '@tanstack/react-router'
import type { CSSProperties, ReactNode } from 'react'
import { MONTHS, formatJalali } from '../../data/festivals/calendar'
import { ageOn, dayNumberDate, nextBirthday } from '../../lib/birthday/age'
import { hijriLunar } from '../../lib/birthday/moment'
import type { BirthdayDay, Cited } from '../../lib/birthday/types'
import type { DayEntry } from '../../lib/daily/types'
import { fa, range } from '../../lib/format'
import { FestivalIcon } from '../festivals/FestivalIcon'
import { Shamseh } from '../Ornament'
import { BirthdayNotables } from './BirthdayNotables'

const KIND = { event: 'رویداد', birth: 'زادروز', death: 'درگذشت' } as const
const MATCH = {
  exact: 'در چنین روزی',
  near: 'در چنین روزی چیزی در پرونده‌ها نیست؛ نزدیک‌ترین رویدادها:',
  month: 'نزدیک‌ترین رویدادهای همین ماه:',
  none: '',
} as const
const big = (n: number) => fa(n.toLocaleString('en-US').replace(/,/g, '٬'))

function yearText(y: number) { return y < 0 ? `${fa(-y)} پ.م` : `${fa(y)} م` }

/** «۲٬۵۶۵ سال پیش از تولدت» against the birth year, or «… سال پیش» against today */
function distance(y: number, birthYear: number | null, thisYear: number) {
  if (birthYear == null) {
    const n = y < 0 ? thisYear - y - 1 : thisYear - y
    return n <= 0 ? 'امسال' : `${big(n)} سال پیش`
  }
  const n = y < 0 ? birthYear - y - 1 : birthYear - y
  if (n === 0) return 'در سال تولدت'
  return n > 0 ? `${big(n)} سال پیش از تولدت` : `${big(-n)} سال پس از تولدت`
}

function Sources({ list, label = 'منبع' }: { list: Cited[]; label?: string }) {
  if (!list.length) return null
  return (
    <details className="bd-src">
      <summary>{label}</summary>
      <ul>{list.map((s, i) => <li key={i}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> : s.title}{s.at ? `، ${s.at}` : ''}</li>)}</ul>
    </details>
  )
}

function Section({ i, className = '', label, children }: { i: number; className?: string; label: string; children: ReactNode }) {
  return <section className={`bd-card ${className}`} aria-label={label} style={{ '--i': i } as CSSProperties}>{children}</section>
}

function EventItem({ e, birthYear, thisYear }: { e: DayEntry; birthYear: number | null; thisYear: number }) {
  return (
    <li className="bd-event" data-kind={e.kind}>
      <div className="bd-event-year">
        <span className="bd-event-y">{yearText(e.y)}</span>
        <span className="bd-event-ago">{distance(e.y, birthYear, thisYear)}</span>
      </div>
      <div className="bd-event-body">
        <p className="bd-event-meta"><span className="bd-chip">{KIND[e.kind]}</span> {e.when}</p>
        <a className="bd-event-title" href={e.href}><span className="bd-event-page">{e.page}:</span> {e.title}</a>
        {e.body && <p className="bd-text">{e.body}</p>}
        <Sources list={e.sources} />
      </div>
    </li>
  )
}

export interface BirthdayResultProps {
  day: BirthdayDay
  /** the reader's Tehran day (Solar Hijri), once mounted; the age and countdown need it */
  today: { y: number; m: number; d: number } | null
  share?: ReactNode
  /** the exact moment card (a year and a time were given) */
  moment?: ReactNode
  /** «روایت هوش مصنوعی», after the sourced sections */
  ai?: ReactNode
}

export function BirthdayResult({ day, today, share, moment, ai }: BirthdayResultProps) {
  const b = day.birthday
  const birth = b.jalali.y != null ? { y: b.jalali.y, m: b.jalali.m, d: b.jalali.d } : null
  const age = birth && today ? ageOn(birth, today) : null
  const next = today ? nextBirthday(b.jalali, today) : null
  const thisYearG = today ? today.y + 621 : new Date().getFullYear()
  const fest = day.festivals[0]
  const lunar = b.gregorian.y != null ? hijriLunar({ y: b.gregorian.y, m: b.gregorian.m, d: b.gregorian.d }) : null
  let i = 0

  return (
    <div className="bd-result" aria-live="polite">
      <header className="bd-reveal" style={{ '--i': i++ } as CSSProperties}>
        <div className="bd-seal" aria-hidden="true">
          <Shamseh className="bd-seal-sun" />
          <span className="bd-seal-d">{fa(b.jalali.d)}</span>
          <span className="bd-seal-m">{MONTHS[b.jalali.m - 1]}</span>
        </div>
        <p className="bd-kicker">زادروز تو در تاریخ ایران</p>
        <h2 className="bd-title">{day.labels.jalali}{b.jalali.y != null && <span className="bd-title-y"> {fa(b.jalali.y)}</span>}</h2>
        <p className="bd-sub">
          {day.labels.gregorian}{b.gregorian.y != null ? ` ${fa(b.gregorian.y)}` : ''}
          {b.approximate && <span className="bd-approx" title="بی سال، روز میلادی در برخی سال‌ها یک روز جابه‌جا می‌شود"> · در بیشتر سال‌ها</span>}
          {age && <span> · زاده‌شده در روز {age.weekday}</span>}
        </p>
        {lunar && <p className="bd-sub bd-lunar">{lunar.label} <span className="bd-approx" title="به حساب گاه‌شماری قمری حسابی؛ تاریخ رسمی قمری در ایران با رؤیت ماه است و ممکن است یک روز جابه‌جا باشد">(قمری، تقریبی)</span></p>}
        {fest && <p className="bd-banner" style={{ '--c': fest.accent } as CSSProperties}>✦ زادروزت هم‌روز با <Link to="/festivals/$slug" params={{ slug: fest.slug }}>{fest.name}</Link> است ✦</p>}
      </header>

      {(age || next) && (
        <Section i={i++} className="bd-life" label="سن و زادروز بعدی">
          <ul className="bd-stats">
            {age && <li><b>{fa(age.years)}</b><span>سال خورشیدی</span><small>{fa(age.months)} ماه و {fa(age.days)} روز</small></li>}
            {age && <li><b>{big(age.daysLived)}</b><span>روز زندگی</span><small>{age.daysLived < 10000 ? `روز ۱۰٬۰۰۰: ${formatJalali(dayNumberDate(birth!, 10000), true)}` : `از ${formatJalali(birth!, true)}`}</small></li>}
            {next && <li><b>{next.days === 0 ? '🎉' : fa(next.days)}</b><span>{next.days === 0 ? 'امروز زادروز توست' : 'روز تا زادروز بعدی'}</span><small>{formatJalali(next.date, true)}</small></li>}
          </ul>
        </Section>
      )}

      {moment}

      {day.history.entries.length > 0 && (
        <Section i={i++} className="bd-history" label="رویدادهای این روز">
          <h3 className="bd-h3">{MATCH[day.history.match]}</h3>
          <ol className="bd-events">
            {day.history.entries.map((e) => <EventItem key={e.id} e={e} birthYear={b.gregorian.y} thisYear={thisYearG} />)}
          </ol>
          <p className="bd-foot">تاریخ‌ها همان‌گونه آمده‌اند که پرونده‌ها و منابعشان نوشته‌اند؛ تاریخ‌های باستانی به گاه‌شماری منبع است.</p>
        </Section>
      )}

      {day.notables.total > 0 && (
        <Section i={i++} className="bd-notables" label="نامداران و رویدادهای این روز">
          <BirthdayNotables notables={day.notables} />
        </Section>
      )}

      {day.month && (
        <Section i={i++} className="bd-month-card" label={`ماه ${day.month.name}`}>
          <div className="bd-month-head" style={{ '--c': day.month.feast.accent } as CSSProperties}>
            <FestivalIcon name={day.month.feast.icon} className="bd-month-icon" />
            <div>
              <p className="bd-kicker">ماه تو</p>
              <h3 className="bd-h3">{day.month.name}</h3>
            </div>
          </div>
          <p className="bd-text">{day.month.meaning}</p>
          <p className="bd-more"><Link to="/festivals/$slug" params={{ slug: day.month.feast.slug }}>جشن این ماه: {day.month.feast.name} ({day.month.feast.dateLabel}) ←</Link></p>
          <Sources list={day.month.sources} />
        </Section>
      )}

      {(day.festivals.length > 0 || day.nextFestival) && (
        <Section i={i++} className="bd-fests" label="جشن‌ها">
          <h3 className="bd-h3">جشن‌ها</h3>
          <ul className="bd-fest-list">
            {day.festivals.map((f) => (
              <li key={f.slug}>
                <Link to="/festivals/$slug" params={{ slug: f.slug }} className="bd-fest is-same" style={{ '--c': f.accent } as CSSProperties}>
                  <FestivalIcon name={f.icon} className="bd-fest-icon" />
                  <span><b>{f.name}</b><small>همان روز زادروزت · {f.dateLabel}</small><em>{f.tagline}</em></span>
                </Link>
              </li>
            ))}
            {day.nextFestival && (
              <li>
                <Link to="/festivals/$slug" params={{ slug: day.nextFestival.festival.slug }} className="bd-fest" style={{ '--c': day.nextFestival.festival.accent } as CSSProperties}>
                  <FestivalIcon name={day.nextFestival.festival.icon} className="bd-fest-icon" />
                  <span><b>{day.nextFestival.festival.name}</b><small>{fa(day.nextFestival.days)} روز پس از زادروزت · {day.nextFestival.festival.dateLabel}</small><em>{day.nextFestival.festival.tagline}</em></span>
                </Link>
              </li>
            )}
          </ul>
        </Section>
      )}

      {day.year && (day.year.rulers.length > 0 || day.year.events.length > 0) && (
        <Section i={i++} className="bd-year" label="سال تولد">
          <p className="bd-kicker">سالی که به دنیا آمدی</p>
          <h3 className="bd-h3">{fa(day.year.jalali)} خورشیدی · {fa(day.year.gregorian)} میلادی</h3>
          {day.year.rulers.length > 0 && (
            <ul className="bd-rulers">
              {day.year.rulers.map((r) => (
                <li key={r.id}>
                  <Link to="/king/$slug" params={{ slug: r.id }} className="bd-ruler" style={{ '--c': r.accent } as CSSProperties}>
                    <span className="bd-ruler-crown" aria-hidden="true">♛</span>
                    <span><b>{r.name}</b><small>{r.dynastyName} · {range(r.start, r.end)}</small></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {day.year.events.length > 0 && (
            <ul className="bd-year-events">
              {day.year.events.map((e) => <li key={e.id}><Link to="/dynasty/$slug" params={{ slug: e.dynastySlug }}>{e.title}</Link> <small>({e.dynastyName})</small></li>)}
            </ul>
          )}
          <Sources list={day.year.sources} label="منابع این دودمان‌ها" />
        </Section>
      )}

      {ai}
      {share && <div className="bd-share-wrap" style={{ '--i': i } as CSSProperties}>{share}</div>}
    </div>
  )
}
