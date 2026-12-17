/* The page around a leaf: the leaf itself, yesterday's and tomorrow's, the back of the leaf (the bayt of the day
 * and the day's riddle), the reader's book and the daily reminder. /today shows the reader's own Tehran day (the page
 * is prerendered, so the day is read on the device); /today/MM-DD shows the day in its address. */
import { useEffect, useState } from 'react'
import { MONTHS } from '../../data/festivals/calendar'
import { dayNumber, isoDate, toGregorian, toJalali, WEEKDAYS_FA } from '../../lib/daily/calendar'
import { fa } from '../../lib/format'
import { keyOf, parseKey } from '../../lib/birthday/date'
import { BOOK_PATH, LEAF_PATH, YEAR_KEYS, leafPath, streak } from '../../lib/today/day'
import type { Leaf as LeafData } from '../../lib/today/types'
import { getLeaf } from '../../server/todayApi'
import { useTehranDay } from '../daily/useTehranDay'
import { VerseOfDay } from '../daily/VerseOfDay'
import { ReminderCard } from '../retention/ReminderCard'
import { Leaf, LeafWait } from './Leaf'
import { useLeafBook } from './leafBook'
import '../daily/daily.css'
import './today.css'

const dayLabel = (key: string) => { const md = parseKey(key); return md ? `${fa(md.d)} ${MONTHS[md.m - 1]}` : '' }

function Around({ leaf, isToday }: { leaf: LeafData; isToday: boolean }) {
  return (
    <nav className="lf-around" aria-label="برگ‌های کناری">
      <a className="lf-turn" href={leafPath(leaf.prev)} rel="prev"><span>برگ دیروز</span><b>{dayLabel(leaf.prev)}</b></a>
      {isToday
        ? <p className="lf-turn is-sealed" data-testid="leaf-sealed"><span>برگ فردا</span><b>مُهر است؛ فردا باز می‌شود</b></p>
        : <a className="lf-turn" href={leafPath(leaf.next)} rel="next"><span>برگ فردا</span><b>{dayLabel(leaf.next)}</b></a>}
    </nav>
  )
}

/** `fixed`: the leaf of the day in the address; without it the page finds the reader's own day */
export function LeafPage({ fixed }: { fixed?: LeafData }) {
  const day = useTehranDay()
  const j = day ? toJalali(day.today) : null
  const todayKey = j ? keyOf(j) : null
  const [mine, setMine] = useState<LeafData | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (fixed || !todayKey) return
    let live = true
    setFailed(false)
    getLeaf({ data: { key: todayKey } }).then((l) => { if (live) { setMine(l); setFailed(!l) } }).catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [fixed, todayKey])

  const leaf = fixed ?? mine
  const isToday = !!leaf && leaf.key === todayKey
  const book = useLeafBook(leaf && day ? { key: leaf.key, onIso: isoDate(day.today) } : null)
  const read = book ? Object.keys(book.read).length : 0
  const run = book && day ? streak(book, isoDate(day.today)) : 0
  // the bayt on the back is the one of this leaf's day in the current year
  const md = leaf && j ? { m: leaf.m, d: leaf.d } : null
  const verseDay = md && j ? (isToday && day ? day.dayNum : dayNumber(toGregorian({ y: j.y, m: md.m, d: Math.min(md.d, md.m === 12 ? 29 : 31) }))) : null
  const when = isToday && day && j ? { weekday: WEEKDAYS_FA[new Date(Date.UTC(day.today.y, day.today.m - 1, day.today.d)).getUTCDay()], year: j.y } : null
  const future = !!leaf && !!todayKey && YEAR_KEYS.indexOf(leaf.key) > YEAR_KEYS.indexOf(todayKey)

  return (
    <div className="lf-root">
      <header className="lf-top">
        <p className="lf-kicker">هر روز یک برگ از تاریخ ایران</p>
        {fixed
          ? <p className="lf-top-line">{isToday ? 'این برگِ امروز است.' : <>این برگِ {dayLabel(fixed.key)} است. <a href={LEAF_PATH}>برگ امروز</a></>}</p>
          : <h1 className="lf-top-title">برگ امروز</h1>}
      </header>
      {leaf ? <Leaf leaf={leaf} when={when} heading={fixed ? 'h1' : 'h2'} /> : failed
        ? <p className="lf-fail" role="alert">برگ امروز بارگذاری نشد. کمی بعد دوباره سر بزن.</p>
        : <LeafWait />}
      {leaf && <Around leaf={leaf} isToday={isToday} />}
      {leaf && (
        <p className="lf-book-line" data-testid="leaf-book-line">
          {read > 0
            ? <>تا امروز {fa(read)} برگ خوانده‌ای{run > 1 ? ` و ${fa(run)} روز پیاپی آمده‌ای` : ''}. </>
            : <>هر برگی که بخوانی در دفترت می‌ماند. </>}
          <a href={BOOK_PATH}>دفتر برگ‌های من</a>
        </p>
      )}
      <section className="lf-back" aria-labelledby="lf-back-h">
        <h2 id="lf-back-h" className="lf-back-h">پشت برگ</h2>
        {verseDay !== null && !future ? <VerseOfDay dayNum={verseDay} mode="bayt" /> : <div className="lf-back-wait" aria-hidden="true" />}
        <div className="lf-doors">
          {leaf && <a className="lf-door" href={`/minute/${leaf.key}`}><span>ایران در یک دقیقه</span><b>همین برگ، چند قاب؛ عکس و ویدیو برای فرستادن</b></a>}
          <a className="lf-door" href="/chistan"><span>چیستان امروز</span><b>چند نشانه، یک نام. من کیستم؟</b></a>
          <a className="lf-door" href="/quiz"><span>آزمونک روز</span><b>یک رویداد، چهار سال. کدام درست است؟</b></a>
        </div>
      </section>
      <ReminderCard kind="daily" />
    </div>
  )
}
