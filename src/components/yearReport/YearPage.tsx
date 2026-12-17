/* «کارنامهٔ سال»: the reader's own year on the site, counted in the browser from what it already keeps (the
 * passport, the reading shelf, the daily quiz, «کجای ایران؟»). `/year` is the reader's own; `/year/r/<numbers>` is
 * a report someone sent. Steps go to the step log as `year-report`. */
import { useEffect, useMemo, useState } from 'react'
import { tehranToday } from '../../data/festivals/upcoming'
import { NAME_MAX } from '../../lib/birthday/cardName'
import { fa } from '../../lib/format'
import { inCatalog, stampHref, stampLabel, type PassportCatalog } from '../../lib/passport/catalog'
import { toRecords } from '../../lib/passport/state'
import { passportStore } from '../../lib/passport/store'
import type { StampId } from '../../lib/passport/stamps'
import { EMPTY_READING, type ReadingState } from '../../lib/progress/reading'
import { progressStore } from '../../lib/progress/store'
import { parseQuizState, QUIZ_STORE_KEY } from '../../lib/retention/quiz'
import { step } from '../../lib/share/steps'
import { cleanStore, guessesOf, isOver, isWon, WHERE_STORE } from '../../lib/where/model'
import {
  defaultYear, factsOf, isReportSeason, jalaliOf, monthName, numbersOf, titleOf, YEAR_NAME_STORE, YEAR_SIZES, yearFileName, yearHeadline, yearImagePath,
  yearName, yearPagePath, yearReport, yearsWithData, yearText, type YearInput, type YearNumbers, type YearSize,
} from '../../lib/yearReport/model'
import { loadCatalog } from '../passport/catalogClient'
import { ShareCard } from '../share/ShareCard'
import './year.css'

function gather(): YearInput {
  const reading = progressStore().get<ReadingState>('reading', EMPTY_READING)
  let quiz: YearInput['quiz'] = []
  let where: YearInput['where'] = []
  try { quiz = Object.entries(parseQuizState(localStorage.getItem(QUIZ_STORE_KEY)).days).map(([date, r]) => ({ date, correct: r.correct })) } catch { /* storage is off */ }
  try {
    const store = cleanStore(JSON.parse(localStorage.getItem(WHERE_STORE) ?? '{}'))
    where = Object.entries(store).map(([date, slugs]) => ({ date, g: guessesOf(date, slugs) })).filter((x) => isOver(x.g)).map((x) => ({ date: x.date, won: isWon(x.g) }))
  } catch { /* storage is off */ }
  return {
    stamps: toRecords(passportStore.read()),
    pages: Object.entries(reading?.seen ?? {}).map(([path, v]) => ({ path, at: v.at, pct: v.pct, title: v.title })),
    quiz, where,
  }
}

function Tiles({ n }: { n: YearNumbers }) {
  const facts = factsOf(n)
  if (!facts.length) return null
  return <dl className="yr-tiles">{facts.map((f) => <div key={f.label}><dd>{f.value}</dd><dt>{f.label}</dt></div>)}</dl>
}

const NEXT = [
  { href: '/passport', label: 'گذرنامهٔ تاریخ', hint: 'هر دودمان و فرمانروایی که بخوانی یک مُهر می‌شود' },
  { href: '/quiz', label: 'آزمونک روز', hint: 'هر روز یک پرسش' },
  { href: '/where', label: 'کجای ایران؟', hint: 'هر روز شکل یک استان' },
  { href: '/cup', label: 'جام جمعه', hint: 'هر جمعه ساعت ۲۱' },
] as const

export function YearPage() {
  const [input, setInput] = useState<YearInput | null>(null)
  const [catalog, setCatalog] = useState<PassportCatalog | null>(null)
  const [thisYear, setThisYear] = useState(0)
  const [year, setYear] = useState(0)
  const [typed, setTyped] = useState('')
  const [season, setSeason] = useState(false)

  useEffect(() => {
    const today = tehranToday(new Date())
    const data = gather()
    setInput(data); setThisYear(today.y); setYear(defaultYear(today)); setSeason(isReportSeason(today))
    try { setTyped(localStorage.getItem(YEAR_NAME_STORE) ?? '') } catch { /* storage is off */ }
    void loadCatalog().then(setCatalog).catch(() => undefined)
    const r = yearReport(defaultYear(today), data)
    step('year-report', 'open', { view: 'own', year: r.year, empty: r.empty, days: r.activeDays, title: titleOf(numbersOf(r)).name })
  }, [])

  // once the catalog is here, a stamp the site does not have (a hand-edited store) is not counted
  const report = useMemo(() => (input && year ? yearReport(year, catalog ? { ...input, stamps: input.stamps.filter((x) => inCatalog(catalog, x.id)) } : input) : null), [input, year, catalog])
  const years = useMemo(() => (input && thisYear ? yearsWithData(input, thisYear) : []), [input, thisYear])
  if (!report || !input) return <div className="yr-root"><header className="yr-hero"><p className="yr-kicker">کارنامهٔ سال</p><h1>کارنامهٔ تو</h1></header><p className="yr-wait" role="status">در حال شمردن…</p></div>

  const n = numbersOf(report)
  const title = titleOf(n)
  const name = yearName(typed)
  const label = (id: StampId) => (catalog ? stampLabel(catalog, id) : null)
  const list = (ids: StampId[], max: number) => ids.map((id) => ({ id, name: label(id) })).filter((x): x is { id: StampId; name: string } => !!x.name).slice(0, max)
  const first = report.first ? { name: label(report.first.id), at: jalaliOf(report.first.at) } : null
  const saveName = (v: string) => { setTyped(v); try { localStorage.setItem(YEAR_NAME_STORE, v) } catch { /* storage is off */ } }

  return (
    <div className="yr-root">
      <header className="yr-hero">
        <p className="yr-kicker">کارنامهٔ سال</p>
        <h1>کارنامهٔ {fa(report.year)} تو</h1>
        <p>{report.year === thisYear ? 'از نوروز تا امروز در تاریخ ایران چه کرده‌ای؟' : `سال ${fa(report.year)} تو در تاریخ ایران.`}{season && report.year !== thisYear ? ' سال تازه مبارک.' : ''}</p>
      </header>

      {years.length > 1 && (
        <div className="yr-years" role="tablist" aria-label="سال">
          {years.map((y) => <button key={y} type="button" role="tab" aria-selected={y === year} className={y === year ? 'is-on' : undefined} onClick={() => { setYear(y); step('year-report', 'pick-year', { year: y }) }}>{fa(y)}</button>)}
        </div>
      )}

      <section className="yr-box yr-center" aria-live="polite">
        <p className="yr-title">«{title.name}»</p>
        <p className="yr-line">{title.line}</p>
        <Tiles n={n} />
        {report.empty && <p className="yr-note">هنوز چیزی برای این سال ثبت نشده. از همین‌جا شروع کن؛ کارنامه خودش پر می‌شود.</p>}
        {report.busiestMonth > 0 && <p className="yr-month">پرکارترین ماه تو: <b>{monthName(report.busiestMonth)}</b></p>}
        {first?.name && <p className="yr-note">نخستین مُهر امسال: {first.name}، {fa(first.at.d)} {monthName(first.at.m)}.</p>}
      </section>

      {(report.dynasties.length > 0 || report.figures.length > 0) && (
        <section className="yr-box">
          <h2 className="yr-h">مُهرهای امسال گذرنامه</h2>
          {report.dynasties.length > 0 && (
            <>
              <h3 className="yr-sub">دودمان‌ها ({fa(report.dynasties.length)})</h3>
              <ul className="yr-chips">{list(report.dynasties, 60).map((x) => <li key={x.id}><a href={stampHref(x.id)}>{x.name}</a></li>)}</ul>
            </>
          )}
          {report.figures.length > 0 && (
            <>
              <h3 className="yr-sub">فرمانروایان ({fa(report.figures.length)})</h3>
              <ul className="yr-chips">{list(report.figures, 24).map((x) => <li key={x.id}><a href={stampHref(x.id)}>{x.name}</a></li>)}</ul>
              {report.figures.length > 24 && <p className="yr-note">و {fa(report.figures.length - 24)} فرمانروای دیگر در <a href="/passport">گذرنامه</a>.</p>}
            </>
          )}
        </section>
      )}

      {report.pages.length > 0 && (
        <section className="yr-box">
          <h2 className="yr-h">آخرین صفحه‌هایی که خواندی</h2>
          <ul className="yr-pages">{report.pages.slice(0, 8).map((p) => <li key={p.path}><a href={p.path}>{p.title || p.path}</a></li>)}</ul>
          {report.pages.length > 8 && <p className="yr-note">و {fa(report.pages.length - 8)} صفحهٔ دیگر.</p>}
        </section>
      )}

      <section className="yr-box yr-center">
        <h2 className="yr-h">کارنامه‌ات را بفرست</h2>
        <label className="yr-name">
          <span>نام روی کارت <small>(اختیاری)</small></span>
          <input type="text" value={typed} maxLength={NAME_MAX} autoComplete="given-name" placeholder="مثلاً سارا" onChange={(e) => saveName(e.target.value)} />
        </label>
        <ShareCard<YearSize>
          key={`${report.year}-${name ?? ''}`}
          feature="year-report" sizes={YEAR_SIZES} initial="story"
          image={(size) => yearImagePath(n, size, name)} fileName={(size) => yearFileName(n, size)}
          page={yearPagePath(n, name)} text={yearText(n, name)} title={yearHeadline(n, name)}
          facts={{ year: n.year, title: title.name, days: n.days, named: !!name }}
          note="روی کارت فقط عددها و نامی می‌آید که خودت می‌نویسی، نه اینکه چه خوانده‌ای."
        />
      </section>

      <section className="yr-box">
        <h2 className="yr-h">{report.empty ? 'از کجا شروع کنم؟' : 'کارنامه را پرتر کن'}</h2>
        <ul className="yr-next">{NEXT.map((x) => <li key={x.href}><a href={x.href} onClick={() => step('year-report', 'next', { to: x.href })}><b>{x.label}</b><span>{x.hint}</span></a></li>)}</ul>
      </section>

      <p className="yr-note">این کارنامه در همین مرورگر و از چیزهایی ساخته می‌شود که خود مرورگرت نگه داشته است (و اگر وارد حسابت شده باشی، مُهرهای حسابت). چیزی برای ساختنش به سرور فرستاده نمی‌شود. آزمونک روز فقط شصت روز آخر را نگه می‌دارد.</p>
    </div>
  )
}

/** A report someone sent: its numbers, and the way to one's own. */
export function YearShared({ numbers: n, name }: { numbers: YearNumbers; name: string | null }) {
  useEffect(() => { step('year-report', 'open', { view: 'shared', year: n.year, title: titleOf(n).name, named: !!name }) }, [n, name])
  const title = titleOf(n)
  return (
    <div className="yr-root">
      <header className="yr-hero">
        <p className="yr-kicker">کارنامهٔ سال</p>
        <h1>{name ? `کارنامهٔ ${fa(n.year)} ${name}` : `کارنامهٔ ${fa(n.year)} یک خواننده`}</h1>
        <p>یک سال با تاریخ ایران، به روایت عددها.</p>
      </header>
      <section className="yr-box yr-center">
        <p className="yr-title">«{title.name}»</p>
        <p className="yr-line">{title.line}</p>
        <Tiles n={n} />
        {n.month > 0 && <p className="yr-month">پرکارترین ماه: <b>{monthName(n.month)}</b></p>}
        <p className="yr-note">این عددها را خود فرستنده از مرورگرش فرستاده است.</p>
      </section>
      <section className="yr-box yr-center">
        <h2 className="yr-h">کارنامهٔ تو چه شکلی است؟</h2>
        <a className="yr-btn is-primary" href="/year" onClick={() => step('year-report', 'own-from-shared', { year: n.year })}>کارنامهٔ خودم را ببینم</a>
      </section>
    </div>
  )
}
