/* «از خودش بپرس»: a private interview kit. The reader says when an elder of the family was born and where they grew
 * up; the page makes a sheet of questions (a fixed bank, and questions from entries the site already holds for the
 * years of that life, each with a one-line why and its source). Answers are typed here, kept in this browser only, can
 * be saved to a file and brought back, and print as a book. Only anonymous steps are logged. Model: lib/elders. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { tehranToday } from '../../data/festivals/upcoming'
import { loadCityIndex } from '../../lib/city/indexClient'
import { searchCities } from '../../lib/city/search'
import { fa } from '../../lib/format'
import { bookOf, bookSources, bookTitle, cleanElder, eventQuestions, generalQuestions, LIMITS, packFile, unpackFile, type Elder, type Question, type Sheet } from '../../lib/elders/model'
import { MIN_YEAR } from '../../lib/birthday/date'
import { step } from '../../lib/share/steps'
import { getLifeLine } from '../../server/lifeApi'
import { readSaved, writeSaved } from './store'
import './elders.css'

const toLatin = (s: string) => s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))

export function EldersPage({ thisYear: built }: { thisYear: number }) {
  const [thisYear, setNow] = useState(built)
  const [elder, setElder] = useState<Elder | null>(null)
  const [sheet, setSheet] = useState<Sheet>({ removed: [], answers: {} })
  const [events, setEvents] = useState<Question[] | null>(null)
  const [editing, setEditing] = useState(false)
  const [ready, setReady] = useState(false)
  const [sure, setSure] = useState(false)
  const [msg, setMsg] = useState('')
  const answered = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const y = Math.max(built, tehranToday(new Date()).y)
    setNow(y)
    const s = readSaved(y)
    if (s) { setElder(s.elder); setSheet(s.sheet) }
    setReady(true)
    step('ask-elders', 'open', { returning: !!s })
  }, [built])

  // the entries of the elder's years: from the site's own life line (read only)
  useEffect(() => {
    if (!elder) { setEvents(null); return }
    let live = true
    getLifeLine({ data: { year: String(elder.born) } }).then((l) => { if (live) setEvents(l ? eventQuestions(l.years, elder) : []) }, () => { if (live) setEvents([]) })
    return () => { live = false }
  }, [elder])

  const questions = useMemo(() => (elder ? [...generalQuestions(elder), ...(events ?? [])] : []), [elder, events])
  const book = useMemo(() => bookOf(questions, sheet), [questions, sheet])
  const removedCount = useMemo(() => questions.filter((q) => sheet.removed.includes(q.id) && !sheet.answers[q.id]).length, [questions, sheet])

  const save = useCallback((e: Elder | null, s: Sheet) => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => writeSaved(e ? { elder: e, sheet: s } : null), 400)
  }, [])
  const change = (s: Sheet) => { setSheet(s); save(elder, s) }
  const answer = (id: string, text: string) => {
    if (!answered.current && text.trim()) { answered.current = true; step('ask-elders', 'answer') }
    const answers = { ...sheet.answers }
    if (text.trim()) answers[id] = text.slice(0, LIMITS.answer); else delete answers[id]
    change({ ...sheet, answers })
  }
  const remove = (id: string) => change({ ...sheet, removed: [...new Set([...sheet.removed, id])] })

  const begin = (e: Elder) => {
    setElder(e); setEditing(false); writeSaved({ elder: e, sheet })
    step('ask-elders', 'start', { decade: Math.floor(e.born / 10) * 10, town: !!e.town })
  }
  const exportFile = () => {
    if (!elder) return
    const url = URL.createObjectURL(new Blob([packFile(elder, sheet)], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = 'ketab-zendegi.json'; a.click(); URL.revokeObjectURL(url)
    step('ask-elders', 'export')
  }
  const importFile = async (f: File | undefined) => {
    if (!f || f.size > 400_000) { setMsg('این پرونده خیلی بزرگ است یا انتخاب نشد.'); return }
    const got = unpackFile(await f.text(), thisYear)
    if (!got) { setMsg('این پرونده از همین صفحه نیست یا خراب است.'); return }
    setElder(got.elder); setSheet(got.sheet); writeSaved(got); setMsg('پرونده خوانده شد.'); step('ask-elders', 'import')
  }
  const wipe = () => { setElder(null); setSheet({ removed: [], answers: {} }); setEvents(null); writeSaved(null); setSure(false); setMsg('همه‌چیز از این مرورگر پاک شد.') }

  if (!ready) return <main className="ea-root"><Hero /></main>
  if (!elder || editing) return (
    <main className="ea-root">
      <Hero />
      <SetupForm initial={elder} thisYear={thisYear} onSubmit={begin} />
      <p className="ea-fine ea-import">قبلاً پرونده‌ای ذخیره کرده‌ای؟ <label className="ea-link">از پرونده بخوان<input type="file" accept="application/json,.json" hidden onChange={(e) => void importFile(e.target.files?.[0])} /></label></p>
      {msg ? <p className="ea-fine" role="status">{msg}</p> : null}
    </main>
  )

  return (
    <main className="ea-root">
      <div className="ea-screen"><Hero compact title={bookTitle(elder)} /></div>
      <section className="ea-cover" aria-hidden="true">
        <p>{elder.town ? `${elder.town} · ` : ''}متولد ${fa(elder.born)}</p>
        <h1>{bookTitle(elder)}</h1>
        <p>پرسش‌ها و پاسخ‌ها، گردآوری‌شده در خانواده</p>
      </section>
      <div className="ea-bar ea-screen" role="toolbar" aria-label="کارها">
        <button type="button" className="ea-btn" onClick={() => { step('ask-elders', 'print'); window.print() }}>چاپ یا ذخیره به‌صورت PDF</button>
        <button type="button" className="ea-link" onClick={exportFile}>ذخیرهٔ پرونده</button>
        <label className="ea-link">از پرونده بخوان<input type="file" accept="application/json,.json" hidden onChange={(e) => void importFile(e.target.files?.[0])} /></label>
        <button type="button" className="ea-link" onClick={() => setEditing(true)}>ویرایش مشخصات</button>
        {sure
          ? <span>همهٔ پاسخ‌ها از این مرورگر پاک شود؟ <button type="button" className="ea-link" onClick={wipe}>بله، پاک کن</button> <button type="button" className="ea-link" onClick={() => setSure(false)}>نه</button></span>
          : <button type="button" className="ea-link" onClick={() => setSure(true)}>پاک کردن</button>}
      </div>
      {msg ? <p className="ea-fine ea-screen" role="status">{msg}</p> : null}
      <p className="ea-fine ea-screen">پاسخ‌ها فقط در همین مرورگر می‌مانند و جایی فرستاده نمی‌شوند. هر پرسشی را که نمی‌خواهی بپرسی با «نپرس» کنار بگذار؛ پرسش‌های دردناک را حتماً به خود آن بزرگ بسپار.</p>
      {events === null ? <p className="ea-fine ea-screen" aria-live="polite">پرسش‌های ویژهٔ سال‌های زندگی‌اش را می‌سازم…</p> : null}

      {book.map((t) => (
        <section key={t.id} className="ea-theme" aria-labelledby={`ea-${t.id}`}>
          <h2 id={`ea-${t.id}`}>{t.label}</h2>
          {t.items.map(({ q, answer: a }) => (
            <div key={q.id} className="ea-q">
              <label htmlFor={`a-${q.id}`} className="ea-qtext">{q.text}</label>
              {q.why ? <p className="ea-why"><b>چرا می‌پرسیم:</b> {q.why.line} <a href={q.why.href} {...(q.why.href.startsWith('http') ? { rel: 'noopener noreferrer', target: '_blank' } : {})}>صفحه</a>{q.why.sourceUrl ? <> · <a href={q.why.sourceUrl} rel="noopener noreferrer" target="_blank">{q.why.source}</a></> : <> · {q.why.source}</>}</p> : null}
              <textarea id={`a-${q.id}`} className="ea-ans" rows={3} maxLength={LIMITS.answer} value={a} onChange={(e) => answer(q.id, e.target.value)} placeholder="پاسخ را اینجا بنویس" />
              <div className="ea-print-ans" aria-hidden="true">{a || '\u00A0'}</div>
              {!a ? <button type="button" className="ea-link ea-screen" onClick={() => remove(q.id)}>نپرس</button> : null}
            </div>
          ))}
        </section>
      ))}
      {removedCount ? <p className="ea-fine ea-screen"><button type="button" className="ea-link" onClick={() => change({ ...sheet, removed: [] })}>{fa(removedCount)} پرسش کنار گذاشته‌شده را برگردان</button></p> : null}

      <section className="ea-sources" aria-label="منبع‌ها">
        <h2>منبع پرسش‌های تاریخی</h2>
        {bookSources(book).length ? <ul>{bookSources(book).map((s) => <li key={s.title + s.href}>{s.title}{s.url ? <> — <span dir="ltr">{s.url}</span></> : null}</li>)}</ul> : <p className="ea-fine">پرسش تاریخی در این کتاب نیست.</p>}
        <p className="ea-fine">پرسش‌های تاریخی از ثبت‌های همین سایت برای سال‌های زندگی ساخته شده‌اند و عنوان‌شان بی‌تغییر آمده است. این‌ها فقط بهانهٔ گفت‌وگوست و نه ادعا دربارهٔ اینکه آن بزرگ در آن رویداد بوده باشد.</p>
      </section>
    </main>
  )
}

function Hero({ compact, title }: { compact?: boolean; title?: string }) {
  return (
    <header className="ea-hero">
      <p className="ea-kicker">از خودش بپرس</p>
      <h1>{title ?? 'کتاب زندگیِ یکی از بزرگان خانواده را بنویس'}</h1>
      {compact ? null : <p>سال تولد و شهر کودکی‌اش را بنویس؛ برگهٔ پرسشی می‌سازم که از خانهٔ کودکی تا روزهای بزرگ می‌رود و چند پرسش هم از ثبت‌های سایت برای سال‌های خودش دارد. پاسخ‌ها را می‌نویسی و کتابی چاپی می‌شود. هیچ‌چیز جایی فرستاده نمی‌شود.</p>}
    </header>
  )
}

function SetupForm({ initial, thisYear, onSubmit }: { initial: Elder | null; thisYear: number; onSubmit: (e: Elder) => void }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [relation, setRelation] = useState(initial?.relation ?? '')
  const [cal, setCal] = useState<'jalali' | 'gregorian'>('jalali')
  const [year, setYear] = useState(initial ? fa(initial.born) : '')
  const [town, setTown] = useState(initial?.town ?? '')
  const [names, setNames] = useState<string[]>([])
  const [err, setErr] = useState('')
  const rows = useRef<Awaited<ReturnType<typeof loadCityIndex>> | null>(null)
  const suggest = (v: string) => {
    setTown(v)
    const go = () => setNames(rows.current && v.trim() ? searchCities(rows.current, v, 6).map((h) => h.name) : [])
    if (rows.current) go(); else loadCityIndex().then((r) => { rows.current = r; go() }, () => {})
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const n = Number(toLatin(year).trim())
    const born = cal === 'jalali' ? n : n - 621
    const ok = /^\d{4}$/.test(toLatin(year).trim()) ? cleanElder({ name, relation, town, born }, thisYear) : null
    if (!ok) { setErr(`سالی از ${fa(MIN_YEAR[cal])} تا ${fa(cal === 'jalali' ? thisYear : thisYear + 621)} بنویس.`); return }
    setErr(''); onSubmit(ok)
  }
  return (
    <form className="ea-form" onSubmit={submit} noValidate>
      <label>نامش (برای عنوان کتاب؛ اختیاری)<input value={name} maxLength={LIMITS.name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></label>
      <label>نسبتش با تو (مثلاً مادربزرگ؛ اختیاری)<input value={relation} maxLength={LIMITS.relation} onChange={(e) => setRelation(e.target.value)} autoComplete="off" /></label>
      <div className="ea-cal" role="radiogroup" aria-label="تقویم">
        {(['jalali', 'gregorian'] as const).map((c) => <button key={c} type="button" role="radio" aria-checked={cal === c} className={cal === c ? 'is-on' : undefined} onClick={() => { setCal(c); setErr('') }}>{c === 'jalali' ? 'خورشیدی' : 'میلادی'}</button>)}
      </div>
      <label>سال تولد<input inputMode="numeric" maxLength={4} value={year} onChange={(e) => { setYear(e.target.value); setErr('') }} placeholder={cal === 'jalali' ? 'مثلاً ۱۳۳۰' : 'مثلاً ۱۹۵۱'} aria-invalid={!!err} aria-describedby="ea-err" /></label>
      <label>شهر یا روستای کودکی (اختیاری)<input list="ea-towns" value={town} maxLength={LIMITS.town} onChange={(e) => suggest(e.target.value)} autoComplete="off" /></label>
      <datalist id="ea-towns">{names.map((n) => <option key={n} value={n} />)}</datalist>
      <p id="ea-err" className="ea-err" role="alert">{err}</p>
      <button type="submit" className="ea-btn">برگهٔ پرسش را بساز</button>
    </form>
  )
}
