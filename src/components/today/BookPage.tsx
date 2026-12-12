/* «دفتر برگ‌های من»: the year as twelve rows of leaves, the ones this reader has read filled in. Kept in this
 * browser only, and the page says so. Days still ahead this year are shown but not offered. */
import { MONTHS } from '../../data/festivals/calendar'
import { isoDate, toJalali } from '../../lib/daily/calendar'
import { fa } from '../../lib/format'
import { keyOf } from '../../lib/birthday/date'
import { LEAF_PATH, SEAL_AT, YEAR_KEYS, bookPages, leafPath, streak } from '../../lib/today/day'
import { useTehranDay } from '../daily/useTehranDay'
import { useLeafBook } from './leafBook'
import './today.css'

export function BookPage() {
  const day = useTehranDay()
  const book = useLeafBook()
  const todayKey = day ? keyOf(toJalali(day.today)) : null
  const at = todayKey ? YEAR_KEYS.indexOf(todayKey) : -1
  const pages = bookPages(book ?? { v: 1, read: {} })
  const read = book ? Object.keys(book.read).length : 0
  const run = book && day ? streak(book, isoDate(day.today)) : 0
  const seals = pages.filter((p) => p.sealed).length
  return (
    <div className="lf-root lf-book" data-testid="leaf-book" data-ready={!!book && !!day}>
      <header className="lf-top">
        <p className="lf-kicker">هر روز یک برگ از تاریخ ایران</p>
        <h1 className="lf-top-title">دفتر برگ‌های من</h1>
        <p className="lf-top-line">هر برگی که بخوانی اینجا می‌ماند. برگ روزهای گذشته را هر وقت خواستی باز کن؛ برگ روزهای پیشِ رو هنوز مُهر است.</p>
      </header>
      <p className="lf-book-sum" role="status">
        {read > 0
          ? <>{fa(read)} برگ از ۳۶۶ برگ را خوانده‌ای{run > 1 ? `، ${fa(run)} روز پیاپی` : ''}{seals ? ` و ${fa(seals)} مُهر ماه داری` : ''}.</>
          : <>هنوز برگی نخوانده‌ای. از <a href={LEAF_PATH}>برگ امروز</a> آغاز کن.</>}
        {' '}با {fa(SEAL_AT)} برگ از هر ماه، مُهر آن ماه را می‌گیری.
      </p>
      <ol className="lf-months">
        {pages.map((p) => (
          <li key={p.m} className="lf-month-row" data-sealed={p.sealed}>
            <p className="lf-month-name"><b>{MONTHS[p.m - 1]}</b><span>{fa(p.count)} از {fa(p.days.length)}</span>{p.sealed && <i className="lf-seal" title="مُهر این ماه را گرفته‌ای">مُهر</i>}</p>
            <ul className="lf-days">
              {p.days.map((x) => {
                const i = YEAR_KEYS.indexOf(x.key)
                const state = x.key === todayKey ? 'today' : x.read ? 'read' : at >= 0 && i > at ? 'ahead' : 'open'
                const label = `${fa(x.d)} ${MONTHS[p.m - 1]}${x.read ? '، خوانده‌ای' : ''}`
                return (
                  <li key={x.key}>
                    {state === 'ahead' && !x.read
                      ? <span className="lf-day" data-state="ahead" aria-label={`${label}، هنوز نیامده`}>{fa(x.d)}</span>
                      : <a className="lf-day" data-state={state} data-read={x.read} href={x.key === todayKey ? LEAF_PATH : leafPath(x.key)} aria-label={label}>{fa(x.d)}</a>}
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ol>
      <p className="lf-book-note">دفترت در همین مرورگر نگه داشته می‌شود و جایی فرستاده نمی‌شود. اگر داده‌های مرورگر را پاک کنی، دفتر هم پاک می‌شود.</p>
    </div>
  )
}
