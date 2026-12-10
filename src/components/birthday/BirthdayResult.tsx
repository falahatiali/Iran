/* «شناسنامهٔ تاریخی روز تو»: the reveal, from the happiest and most personal to the details. The day in three
 * calendars and its ancient name; the month; who was born on that day; what happened on it, by importance; one
 * computed moment of wonder; the year (with a year); and, folded away, who died on it. Every line is read from the
 * data with its sources; this file only arranges it. The age block uses the reader's own clock. */
import { Link } from '@tanstack/react-router'
import type { CSSProperties, ReactNode } from 'react'
import { formatJalali } from '../../data/festivals/calendar'
import { ageOn, dayNumberDate, nextBirthday } from '../../lib/birthday/age'
import type { BirthdayDay, Cited } from '../../lib/birthday/types'
import { fa, range } from '../../lib/format'
import { FestivalIcon } from '../festivals/FestivalIcon'
import { DayHeader } from './DayHeader'
import { EventList, Remembered, TwinCards } from './DayItems'

const big = (n: number) => fa(n.toLocaleString('en-US').replace(/,/g, '٬'))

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

export interface BirthdayResultProps {
  day: BirthdayDay
  /** the reader's Tehran day (Solar Hijri), once mounted; the age and countdown need it */
  today: { y: number; m: number; d: number } | null
  share?: ReactNode
  /** the exact moment card (a year and a time were given) */
  moment?: ReactNode
}

export function BirthdayResult({ day, today, share, moment }: BirthdayResultProps) {
  const b = day.birthday
  const birth = b.jalali.y != null ? { y: b.jalali.y, m: b.jalali.m, d: b.jalali.d } : null
  const age = birth && today ? ageOn(birth, today) : null
  const next = today ? nextBirthday(b.jalali, today) : null
  const exactBirths = day.births.filter((x) => x.offset === 0).length
  const exactEvents = day.events.filter((x) => x.offset === 0).length
  let i = 0

  return (
    <div className="bd-result" aria-live="polite">
      <DayHeader day={day} weekday={age?.weekday ?? null} i={i++} />

      {day.story.length > 0 && (
        <Section i={i++} className="bd-story" label="روایت روز تو">
          <p className="bd-kicker">روایت روز تو</p>
          <p className="bd-story-text">{day.story.map((s, k) => <a key={k} href={s.href} {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{s.text}</a>).reduce<ReactNode[]>((acc, el, k) => (k ? [...acc, ' ', el] : [el]), [])}</p>
          <p className="bd-foot">هر جمله از یکی از موردهای منبع‌دار همین صفحه ساخته شده و به آن پیوند دارد؛ هیچ‌کدام نوشتهٔ هوش مصنوعی نیست.</p>
        </Section>
      )}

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
          {day.month.verse && (
            <figure className="bd-verse">
              <blockquote><p>{day.month.verse.a}</p><p>{day.month.verse.b}</p></blockquote>
              <figcaption><a href={day.month.verse.url} target="_blank" rel="noopener noreferrer">{day.month.verse.poet}، {day.month.verse.ref} (گنجور)</a></figcaption>
            </figure>
          )}
          <p className="bd-more"><Link to="/festivals/$slug" params={{ slug: day.month.feast.slug }}>جشن این ماه: {day.month.feast.name} ({day.month.feast.dateLabel}) ←</Link></p>
          {day.nextFestival && (
            <p className="bd-more"><Link to="/festivals/$slug" params={{ slug: day.nextFestival.festival.slug }}>نخستین جشن پس از زادروزت: {day.nextFestival.festival.name}، {fa(day.nextFestival.days)} روز بعد ←</Link></p>
          )}
          <Sources list={day.month.sources} />
        </Section>
      )}

      {day.births.length > 0 && (
        <Section i={i++} className="bd-births" label="هم‌روزهای تو">
          <p className="bd-kicker">هم‌روزهای تو</p>
          <h3 className="bd-h3">{exactBirths ? `${fa(exactBirths)} نامدار ایرانی که همین روز به دنیا آمدند` : 'نامداران ایرانی که نزدیک روز تو به دنیا آمدند'}</h3>
          <TwinCards items={day.births} />
          <p className="bd-foot">از ویکی‌داده و پرونده‌های همین سایت، هر کدام با مقالهٔ ویکی‌پدیای فارسی یا منبع خودش؛ فقط تاریخ‌های دقیق تا روز. از ۱۸۰۰ میلادی به این سو، «همین روز» یعنی همین روز خورشیدی؛ پیش از آن، همان روز میلادی که منبع نوشته است.</p>
        </Section>
      )}

      {day.events.length > 0 && (
        <Section i={i++} className="bd-history" label="در همین روز">
          <p className="bd-kicker">در همین روز</p>
          <h3 className="bd-h3">{exactEvents ? 'رویدادهای تاریخ ایران در همین روز، به ترتیب اهمیت' : 'در همین روز رویدادی در پرونده‌ها نیست؛ نزدیک‌ترین‌ها'}</h3>
          <EventList items={day.events} />
        </Section>
      )}

      {day.wonder && (
        <Section i={i++} className="bd-wonder" label="لحظهٔ شگفت">
          <p className="bd-kicker">لحظهٔ شگفت</p>
          <p className="bd-wonder-text"><a href={day.wonder.href}>{day.wonder.text}</a></p>
          <Sources list={day.wonder.sources} />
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

      {day.deaths.length > 0 && (
        <Section i={i++} className="bd-deaths" label="یادشان گرامی">
          <Remembered items={day.deaths} />
        </Section>
      )}

      {share && <div className="bd-share-wrap" style={{ '--i': i } as CSSProperties}>{share}</div>}
    </div>
  )
}
