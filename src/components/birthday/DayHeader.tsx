/* The top of «شناسنامهٔ تاریخی روز تو»: the day in three calendars and its name in the ancient Iranian calendar,
 * announced as a feast when the day's name is the month's own. Read from the day's data; nothing is written here. */
import { Link } from '@tanstack/react-router'
import type { CSSProperties } from 'react'
import { ANCIENT_DAY_SOURCES } from '../../data/calendar/ancientDays'
import { MONTHS } from '../../data/festivals/calendar'
import { UNNAMED_NOTE } from '../../lib/birthday/ancientDay'
import { hijriLunar } from '../../lib/birthday/moment'
import type { BirthdayDay } from '../../lib/birthday/types'
import { fa } from '../../lib/format'
import { Shamseh } from '../Ornament'

export function DayHeader({ day, weekday, i }: { day: BirthdayDay; weekday: string | null; i: number }) {
  const b = day.birthday
  const a = day.ancient
  const lunar = b.gregorian.y != null ? hijriLunar({ y: b.gregorian.y, m: b.gregorian.m, d: b.gregorian.d }) : null
  const fest = day.festivals[0]
  return (
    <header className="bd-reveal" style={{ '--i': i } as CSSProperties}>
      <div className="bd-seal" aria-hidden="true">
        <Shamseh className="bd-seal-sun" />
        <span className="bd-seal-d">{fa(b.jalali.d)}</span>
        <span className="bd-seal-m">{MONTHS[b.jalali.m - 1]}</span>
      </div>
      <p className="bd-kicker">شناسنامهٔ تاریخی روز تو</p>
      <h2 className="bd-title">{day.labels.jalali}{b.jalali.y != null && <span className="bd-title-y"> {fa(b.jalali.y)}</span>}</h2>
      <dl className="bd-cals" aria-label="روز تو در سه گاه‌شمار">
        <div><dt>خورشیدی</dt><dd>{day.labels.jalali}{b.jalali.y != null ? ` ${fa(b.jalali.y)}` : ''}{weekday ? `، ${weekday}` : ''}</dd></div>
        <div>
          <dt>میلادی</dt>
          <dd>{day.labels.gregorian}{b.gregorian.y != null ? ` ${fa(b.gregorian.y)}` : ''}{b.approximate && <span className="bd-approx" title="بی سال، روز میلادی در برخی سال‌ها یک روز جابه‌جا می‌شود"> (در بیشتر سال‌ها)</span>}</dd>
        </div>
        <div>
          <dt>قمری</dt>
          <dd>{lunar ? <>{lunar.label} <span className="bd-approx" title="به حساب گاه‌شماری قمری حسابی؛ تاریخ رسمی قمری با رؤیت ماه است و ممکن است یک روز جابه‌جا باشد">(تقریبی)</span></> : <span className="bd-approx">روز قمری هر سال جابه‌جا می‌شود؛ با سال تولد پیدا می‌شود.</span>}</dd>
        </div>
      </dl>

      <section id="bd-ancient" className="bd-ancient" aria-label="روز تو در گاه‌شمار ایران باستان">
        <p className="bd-ancient-k">در گاه‌شمار ایران باستان</p>
        {a.named ? (
          <>
            <p className="bd-ancient-name">{a.rooz}</p>
            <p className="bd-ancient-mean">روز {fa(a.n)} هر ماه، روزِ {a.meaning} <span dir="ltr" lang="ae-Latn" className="bd-ancient-av">({a.avestan})</span></p>
            {a.feast && a.festival && (
              <p className="bd-banner" style={{ '--c': a.festival.accent } as CSSProperties}>
                ✦ نام روز تو با نام ماهت یکی است: زادروزت <Link to="/festivals/$slug" params={{ slug: a.festival.slug }}>جشن {a.festival.name}</Link> است ✦
              </p>
            )}
          </>
        ) : (
          <>
            <p className="bd-ancient-name">بی‌نام</p>
            <p className="bd-ancient-mean">{UNNAMED_NOTE}</p>
          </>
        )}
        <details className="bd-src bd-ancient-src">
          <summary>این نام‌ها از کجاست؟</summary>
          <p className="bd-text">هر روز ماه خورشیدی را به نامی می‌خوانیم که روزِ هم‌شماره‌اش در گاه‌شمار باستان داشت؛ همان قراری که تقویم جشن‌های امروز ایران دارد (مهرگان ۱۶ مهر، آبانگان ۱۰ آبان). گاه‌شمارهای زرتشتی امروز (شاهنشاهی، قدیمی و فصلی) روزها را گاه جور دیگری می‌شمارند.</p>
          <ul>{ANCIENT_DAY_SOURCES.map((s) => <li key={s.id}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.author}، {s.title}</a>: {s.note}</li>)}</ul>
        </details>
      </section>

      {fest && (!a.named || !a.feast || a.festival?.slug !== fest.slug) && (
        <p className="bd-banner" style={{ '--c': fest.accent } as CSSProperties}>✦ زادروزت هم‌روز با <Link to="/festivals/$slug" params={{ slug: fest.slug }}>{fest.name}</Link> است ✦</p>
      )}
    </header>
  )
}
