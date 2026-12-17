/* «کلاس من». `/class` is where a teacher makes a class and where a browser finds the classes it knows;
 * `/class/<code>` is the class itself: the teacher's desk for the holder of the key (lessons, the invitation, the
 * table), the student's bench for everyone else (a first name, the lessons, the questions, their own scores).
 * Steps go to the step log as `my-class`; never a name. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NAME_MAX } from '../../lib/birthday/cardName'
import { topicChoices } from '../../lib/class/lessons'
import {
  averageOf, CLASS_KEY, CLASS_SIZES, CLASS_STORE, CLASS_TITLE_MAX, classCsv, classFileName, classImagePath, classInvite, classPath, classTitle, cleanMemory, MAX_LESSONS,
  scoreFa, studentName, teacherLink,
  type ClassMemory, type ClassSize, type ClassView, type LessonReview, type LessonView, type OpenLesson,
} from '../../lib/class/model'
import { fa } from '../../lib/format'
import { SITE_URL } from '../../lib/seo'
import { playerKey } from '../../lib/share/player'
import { step } from '../../lib/share/steps'
import { addClassLesson, deleteClass, getClass, getClassLesson, joinClass, makeClass, removeClassLesson, removeClassStudent, renameClass, submitClassLesson } from '../../server/classApi'
import { csrfHeaders } from '../comments/session'
import { ShareCard } from '../share/ShareCard'
import './class.css'

const ERRORS: Record<string, string> = {
  not_found: 'این کلاس پیدا نشد. شاید پیوند ناقص است یا معلم کلاس را برداشته.',
  forbidden: 'این کار فقط با کلید معلم همین کلاس شدنی است.',
  too_many_requests: 'به سقف رسیده‌ای. کمی بعد دوباره امتحان کن.',
  game_closed: 'این کلاس پر شده است.',
  invalid_input: 'نوشته‌ات را نگاه کن: نام باید با یک حرف شروع شود.',
}
const errorText = (code: string) => ERRORS[code] ?? 'کار انجام نشد. اینترنت را نگاه کن و دوباره امتحان کن.'

const readMemory = (): ClassMemory => { try { return cleanMemory(JSON.parse(localStorage.getItem(CLASS_STORE) ?? '{}')) } catch { return cleanMemory(null) } }
function remember(change: (m: ClassMemory) => void): ClassMemory {
  const m = readMemory()
  change(m)
  try { localStorage.setItem(CLASS_STORE, JSON.stringify(m)) } catch { /* storage is off: the class still works in this tab */ }
  return m
}

/* ------------------------------ /class ------------------------------ */

const HOW = [
  ['کلاس بساز', 'یک نام برای کلاس بنویس. حساب کاربری نمی‌خواهد.'],
  ['درس بگذار', 'از دودمان‌های سایت درس انتخاب کن، یا یک آزمون درهم. پرسش‌ها از داده‌های خود سایت ساخته می‌شوند.'],
  ['پیوند را بده', 'دانش‌آموز با پیوند کلاس می‌آید، فقط نام کوچکش را می‌نویسد، درس را می‌خواند و جواب می‌دهد.'],
  ['جدول را ببین', 'نمرهٔ بار اول هر دانش‌آموز در جدول تو می‌نشیند. جدول را چاپ کن یا برای صفحه‌گسترده بگیر.'],
] as const

export function ClassHome() {
  const [title, setTitle] = useState('')
  const [teacher, setTeacher] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [memory, setMemory] = useState<ClassMemory | null>(null)

  useEffect(() => {
    const m = readMemory()
    setMemory(m)
    step('my-class', 'open', { view: 'home', teaching: Object.keys(m.teach).length, sitting: Object.keys(m.sit).length })
  }, [])

  async function make(e: React.FormEvent) {
    e.preventDefault()
    const clean = classTitle(title)
    if (!clean) { setError('نام کلاس را بنویس؛ مثلاً «هفتم ب». نام باید با یک حرف شروع شود.'); return }
    setBusy(true); setError('')
    try {
      const r = await makeClass({ data: { player: playerKey(), title: clean, teacher: studentName(teacher) ?? undefined }, headers: await csrfHeaders() })
      if (!r.ok) { setError(errorText(r.error)); setBusy(false); return }
      remember((m) => { m.teach[r.data.code] = { key: r.data.key, title: r.data.view.title } })
      step('my-class', 'create', { named_teacher: !!studentName(teacher) })
      window.location.assign(classPath(r.data.code))
    } catch { setError(errorText('server')); setBusy(false) }
  }

  const teach = Object.entries(memory?.teach ?? {})
  const sit = Object.entries(memory?.sit ?? {}).filter(([code]) => !memory?.teach[code])
  return (
    <div className="kl-root">
      <header className="kl-hero">
        <p className="kl-kicker">برای معلم‌ها و کلاس‌ها</p>
        <h1>کلاس من</h1>
        <p>یک کلاس بساز، درس و آزمون بگذار، پیوندش را به دانش‌آموزها بده و جدول کلاس را ببین. بدون حساب کاربری و بدون نصب چیزی.</p>
      </header>

      {(teach.length > 0 || sit.length > 0) && (
        <section className="kl-box">
          <h2 className="kl-h">کلاس‌های این مرورگر</h2>
          <ul className="kl-mine">
            {teach.map(([code, c]) => <li key={code}><a href={classPath(code)}><b>{c.title}</b><span>معلم این کلاسی</span></a></li>)}
            {sit.map(([code, c]) => <li key={code}><a href={classPath(code)}><b>{c.title}</b><span>دانش‌آموز این کلاسی</span></a></li>)}
          </ul>
        </section>
      )}

      <section className="kl-box">
        <h2 className="kl-h">کلاس تازه</h2>
        <form className="kl-form" onSubmit={(e) => void make(e)} noValidate>
          <label className="kl-field">
            <span>نام کلاس</span>
            <input type="text" value={title} maxLength={CLASS_TITLE_MAX} placeholder="مثلاً هفتم ب" onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label className="kl-field">
            <span>نام معلم <small>(اختیاری؛ دانش‌آموزها می‌بینند)</small></span>
            <input type="text" value={teacher} maxLength={NAME_MAX} placeholder="مثلاً خانم رضایی" onChange={(e) => setTeacher(e.target.value)} />
          </label>
          {error && <p className="kl-error" role="alert">{error}</p>}
          <button type="submit" className="kl-btn is-primary" disabled={busy}>{busy ? 'در حال ساختن…' : 'کلاس را بساز'}</button>
        </form>
      </section>

      <section className="kl-box">
        <h2 className="kl-h">چطور کار می‌کند؟</h2>
        <ol className="kl-how">{HOW.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ol>
        <p className="kl-note">برگهٔ چاپی هم می‌خواهی؟ <a href="/classroom">جدول دودمان‌ها و برگهٔ پرسش چاپی</a> را ببین.</p>
      </section>

      <p className="kl-note">از دانش‌آموز فقط یک نام کوچک و نمرهٔ درس‌ها نگه داشته می‌شود؛ نه ایمیل، نه شماره. معلم می‌تواند هر دانش‌آموز یا کل کلاس را پاک کند، و کلاسی که ۴۰۰ روز کسی سراغش نرود خودش پاک می‌شود.</p>
    </div>
  )
}

/* ------------------------------ a lesson's questions ------------------------------ */

function Quiz({ lesson, onDone }: { lesson: OpenLesson; onDone: (picks: number[]) => void }) {
  const [picks, setPicks] = useState<number[]>([])
  const head = useRef<HTMLHeadingElement>(null)
  const at = picks.length
  const q = lesson.questions[at]
  useEffect(() => { head.current?.focus() }, [at])
  if (!q) return <p className="kl-wait" role="status">در حال شمردن جواب‌ها…</p>
  const give = (oi: number) => {
    const next = [...picks, oi]
    setPicks(next)
    if (next.length >= lesson.questions.length) onDone(next)
  }
  return (
    <div className="kl-quiz">
      <p className="kl-progress" aria-live="polite">پرسش {fa(at + 1)} از {fa(lesson.questions.length)}</p>
      <div className="kl-bar" aria-hidden="true"><i style={{ inlineSize: `${(at / lesson.questions.length) * 100}%` }} /></div>
      <h3 className="kl-q" tabIndex={-1} ref={head}>{q.q}</h3>
      <div className="kl-opts">{q.options.map((o, i) => <button key={o} type="button" className="kl-opt" onClick={() => give(i)}>{o}</button>)}</div>
      <button type="button" className="kl-skip" onClick={() => give(-1)}>نمی‌دانم، بعدی</button>
    </div>
  )
}

function Review({ r, onBack, onAgain }: { r: LessonReview; onBack: () => void; onAgain: () => void }) {
  return (
    <div className="kl-review">
      <p className="kl-big" role="status">{fa(r.score)} از {fa(r.total)}</p>
      <p className="kl-note">{r.counted ? 'این نمره در جدول کلاس نشست.' : `این بار تمرین بود. نمرهٔ تو در جدول کلاس همان بار اول است: ${scoreFa(r.result)}.`}</p>
      <ol className="kl-answers">
        {r.review.map((x, i) => (
          <li key={i} className={x.pick === x.answer ? 'is-right' : 'is-wrong'}>
            <p className="kl-aq">{x.q}</p>
            <p>{x.pick === x.answer ? <b>درست: </b> : <b>{x.pick < 0 ? 'بی‌جواب. ' : `جواب تو: ${x.options[x.pick]}. `}درست: </b>}{x.options[x.answer]}</p>
            <p className="kl-fact">{x.fact} <a href={x.href}>صفحه‌اش را ببین</a></p>
          </li>
        ))}
      </ol>
      <div className="kl-row">
        <button type="button" className="kl-btn is-primary" onClick={onBack}>برگرد به درس‌ها</button>
        <button type="button" className="kl-btn" onClick={onAgain}>دوباره (تمرین)</button>
      </div>
    </div>
  )
}

/* ------------------------------ the student's bench ------------------------------ */

function Bench({ view, setView }: { view: ClassView; setView: (v: ClassView) => void }) {
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [open, setOpen] = useState<OpenLesson | null>(null)
  const [review, setReview] = useState<LessonReview | null>(null)
  const [round, setRound] = useState(0)
  const code = view.code

  async function join(e: React.FormEvent) {
    e.preventDefault()
    const clean = studentName(name)
    if (!clean) { setError('نام کوچکت را بنویس؛ فقط حرف.'); return }
    setBusy(true); setError('')
    try {
      const r = await joinClass({ data: { code, player: playerKey(), name: clean }, headers: await csrfHeaders() })
      if (!r.ok) { setError(errorText(r.error)); return }
      remember((m) => { m.sit[code] = { title: r.data.title } })
      setView(r.data)
      step('my-class', 'join', { lessons: r.data.lessons.length })
    } catch { setError(errorText('server')) } finally { setBusy(false) }
  }

  async function start(l: LessonView) {
    setError(''); setReview(null)
    try {
      const r = await getClassLesson({ data: { code, player: playerKey(), lesson: l.id } })
      if (!r.ok) { setError(errorText(r.error)); return }
      setOpen(r.data); setRound((n) => n + 1)
      step('my-class', 'lesson-start', { topic: l.topic, again: !!view.me?.results[l.id] })
    } catch { setError(errorText('server')) }
  }
  async function done(picks: number[]) {
    if (!open) return
    try {
      const r = await submitClassLesson({ data: { code, player: playerKey(), lesson: open.id, picks }, headers: await csrfHeaders() })
      if (!r.ok) { setError(errorText(r.error)); setOpen(null); return }
      setReview(r.data)
      step('my-class', 'lesson-done', { score: r.data.score, total: r.data.total, counted: r.data.counted, tries: r.data.result.tries })
      const fresh = await getClass({ data: { code, player: playerKey() } })
      if (fresh.ok) setView(fresh.data)
    } catch { setError(errorText('server')); setOpen(null) }
  }

  if (!view.me) {
    return (
      <section className="kl-box">
        <h2 className="kl-h">بیا تو</h2>
        <form className="kl-form" onSubmit={(e) => void join(e)} noValidate>
          <label className="kl-field">
            <span>نام کوچک تو <small>(معلمت در جدول می‌بیند)</small></span>
            <input type="text" value={name} maxLength={NAME_MAX} autoComplete="given-name" placeholder="مثلاً سارا" onChange={(e) => setName(e.target.value)} required />
          </label>
          {error && <p className="kl-error" role="alert">{error}</p>}
          <button type="submit" className="kl-btn is-primary" disabled={busy}>{busy ? 'صبر کن…' : 'وارد کلاس شو'}</button>
        </form>
        <p className="kl-note">فقط نام کوچک بنویس. نام خانوادگی، شماره یا نشانی ننویس.</p>
      </section>
    )
  }

  if (open) {
    return (
      <section className="kl-box" aria-label={open.title}>
        <h2 className="kl-h">{open.title}</h2>
        {review
          ? <Review r={review} onBack={() => { setOpen(null); setReview(null) }} onAgain={() => { const l = view.lessons.find((x) => x.id === open.id); if (l) void start(l) }} />
          : <Quiz key={round} lesson={open} onDone={(p) => void done(p)} />}
        {error && <p className="kl-error" role="alert">{error}</p>}
      </section>
    )
  }

  const doneCount = view.lessons.filter((l) => view.me?.results[l.id]).length
  return (
    <section className="kl-box">
      <h2 className="kl-h">سلام {view.me.name}</h2>
      <p className="kl-note" role="status">{view.lessons.length ? `${fa(doneCount)} از ${fa(view.lessons.length)} درس را انجام داده‌ای.` : 'معلمت هنوز درسی نگذاشته. کمی بعد دوباره سر بزن.'}</p>
      {error && <p className="kl-error" role="alert">{error}</p>}
      <ol className="kl-lessons">
        {view.lessons.map((l) => {
          const r = view.me?.results[l.id]
          return (
            <li key={l.id} className={r ? 'is-done' : undefined}>
              <div className="kl-lesson-head"><b>{l.title}</b><span>{r ? `نمرهٔ تو: ${scoreFa(r)}` : `${fa(l.questions)} پرسش`}</span></div>
              <div className="kl-row">
                {l.href && <a className="kl-btn" href={l.href} target="_blank" rel="noopener" onClick={() => step('my-class', 'lesson-read', { topic: l.topic })}>اول درس را بخوان</a>}
                <button type="button" className={`kl-btn${r ? '' : ' is-primary'}`} onClick={() => void start(l)}>{r ? 'دوباره (تمرین)' : 'شروع پرسش‌ها'}</button>
              </div>
            </li>
          )
        })}
      </ol>
      <p className="kl-note">نمرهٔ بار اول در جدول معلم می‌نشیند؛ پس اول درس را بخوان. فقط خودت و معلمت نمره‌ات را می‌بینید.</p>
    </section>
  )
}

/* ------------------------------ the teacher's desk ------------------------------ */

function Desk({ view, setView, teacherKey, onGone }: { view: ClassView; setView: (v: ClassView) => void; teacherKey: string; onGone: () => void }) {
  const [topic, setTopic] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [peek, setPeek] = useState<OpenLesson | null>(null)
  const [copied, setCopied] = useState('')
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(view.title)
  const [teacher, setTeacher] = useState(view.teacher ?? '')
  const choices = useMemo(() => topicChoices(), [])
  const code = view.code
  const table = view.table ?? []

  const call = useCallback(async (fn: () => Promise<{ ok: true; data: ClassView } | { ok: false; error: string }>, then?: () => void) => {
    setBusy(true); setError('')
    try {
      const r = await fn()
      if (!r.ok) { setError(errorText(r.error)); return }
      setView(r.data); then?.()
    } catch { setError(errorText('server')) } finally { setBusy(false) }
  }, [setView])

  // while the desk is open, look for students who have come or answered since
  useEffect(() => {
    const t = setInterval(() => {
      if (document.hidden) return
      void getClass({ data: { code, key: teacherKey } }).then((r) => { if (r.ok) setView(r.data) }).catch(() => undefined)
    }, 20_000)
    return () => clearInterval(t)
  }, [code, teacherKey, setView])

  const add = async () => {
    if (!topic) { setError('اول یک درس انتخاب کن.'); return }
    await call(async () => addClassLesson({ data: { code, key: teacherKey, topic }, headers: await csrfHeaders() }), () => { step('my-class', 'add-lesson', { topic, lessons: view.lessons.length + 1 }); setTopic('') })
  }
  const copy = async (what: 'class' | 'teacher') => {
    const link = what === 'class' ? `${SITE_URL}${classPath(code)}` : `${SITE_URL}${teacherLink(code, teacherKey)}`
    try { await navigator.clipboard.writeText(link); setCopied(what); step('my-class', what === 'class' ? 'copy-link' : 'copy-teacher-link'); setTimeout(() => setCopied(''), 2500) } catch { setError('رونوشت نشد. پیوند را از نوار نشانی بردار.') }
  }
  const csv = () => {
    const url = URL.createObjectURL(new Blob([classCsv(view, table)], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url; a.download = `iiraan-class-${code}.csv`; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
    step('my-class', 'table-csv', { students: table.length, lessons: view.lessons.length })
  }
  const look = async (l: LessonView) => {
    try { const r = await getClassLesson({ data: { code, key: teacherKey, lesson: l.id } }); if (r.ok) { setPeek(r.data); step('my-class', 'lesson-peek', { topic: l.topic }) } else setError(errorText(r.error)) } catch { setError(errorText('server')) }
  }
  const dropClass = async () => {
    if (!window.confirm(`کلاس «${view.title}» با همهٔ دانش‌آموزها و نمره‌ها پاک شود؟ این کار برگشت ندارد.`)) return
    try {
      const r = await deleteClass({ data: { code, key: teacherKey }, headers: await csrfHeaders() })
      if (!r.ok) { setError(errorText(r.error)); return }
      remember((m) => { delete m.teach[code]; delete m.sit[code] })
      step('my-class', 'delete-class', { students: table.length })
      onGone()
    } catch { setError(errorText('server')) }
  }

  return (
    <>
      <section className="kl-box kl-noprint">
        <h2 className="kl-h">دعوت دانش‌آموزها</h2>
        <p className="kl-link" dir="ltr">{SITE_URL.replace(/^https?:\/\//, '')}{classPath(code)}</p>
        <div className="kl-row">
          <button type="button" className="kl-btn is-primary" onClick={() => void copy('class')} aria-live="polite">{copied === 'class' ? 'رونوشت شد ✓' : 'رونوشت پیوند کلاس'}</button>
        </div>
        <ShareCard<ClassSize>
          key={`${view.title}-${view.lessons.length}`}
          feature="my-class" sizes={CLASS_SIZES} initial="post"
          image={(size) => classImagePath(code, size, view.lessons.length)} fileName={(size) => classFileName(code, size)}
          page={classPath(code)} text={classInvite(view.title)} title={`کلاس «${view.title}»`}
          facts={{ lessons: view.lessons.length, students: view.students }}
          note="این کارت را در گروه کلاس بگذار. روی کارت نام کلاس، نام معلم و پیوند کلاس است."
        />
      </section>

      <section className="kl-box kl-noprint">
        <h2 className="kl-h">درس‌ها</h2>
        {view.lessons.length === 0 && <p className="kl-note">هنوز درسی نیست. نخستین درس را از فهرست زیر بگذار.</p>}
        <ol className="kl-lessons">
          {view.lessons.map((l) => (
            <li key={l.id}>
              <div className="kl-lesson-head"><b>{l.title}</b><span>{fa(l.questions)} پرسش · {fa(table.filter((s) => s.results[l.id]).length)} نفر جواب داده‌اند</span></div>
              <div className="kl-row">
                {l.href && <a className="kl-btn" href={l.href} target="_blank" rel="noopener">صفحهٔ درس</a>}
                <button type="button" className="kl-btn" onClick={() => void look(l)}>دیدن پرسش‌ها</button>
                <button type="button" className="kl-btn is-danger" disabled={busy} onClick={() => { if (window.confirm(`درس «${l.title}» و نمره‌هایش برداشته شود؟`)) void call(async () => removeClassLesson({ data: { code, key: teacherKey, lesson: l.id }, headers: await csrfHeaders() }), () => step('my-class', 'remove-lesson', { topic: l.topic })) }}>برداشتن</button>
              </div>
              {peek?.id === l.id && (
                <ol className="kl-peek">{peek.questions.map((q) => <li key={q.q + q.options.join()}>{q.q}<span>{q.options.join(' · ')}</span></li>)}</ol>
              )}
            </li>
          ))}
        </ol>
        {view.lessons.length < MAX_LESSONS && (
          <div className="kl-add">
            <label className="kl-field">
              <span>درس تازه</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="">یک درس انتخاب کن…</option>
                {choices.map((g) => <optgroup key={g.era} label={g.era}>{g.topics.map((t) => <option key={t.topic} value={t.topic}>{t.title}</option>)}</optgroup>)}
              </select>
            </label>
            <button type="button" className="kl-btn is-primary" disabled={busy} onClick={() => void add()}>درس را بگذار</button>
          </div>
        )}
        {error && <p className="kl-error" role="alert">{error}</p>}
        <p className="kl-note">هر درسِ دودمان یعنی خواندن صفحهٔ آن دودمان و هشت پرسش از داده‌های همان صفحه. همهٔ کلاس پرسش‌های یکسان می‌گیرند.</p>
      </section>

      <section className="kl-box kl-sheet">
        <h2 className="kl-h">جدول کلاس «{view.title}»</h2>
        {table.length === 0
          ? <p className="kl-note">هنوز کسی نیامده. پیوند کلاس را به دانش‌آموزها بده.</p>
          : (
            <div className="kl-scroll">
              <table className="kl-table">
                <thead><tr><th scope="col">نام</th>{view.lessons.map((l) => <th key={l.id} scope="col">{l.title}</th>)}<th scope="col">میانگین</th><th scope="col" className="kl-noprint"><span className="kl-sr">برداشتن</span></th></tr></thead>
                <tbody>
                  {table.map((s) => {
                    const avg = averageOf(s, view.lessons)
                    return (
                      <tr key={s.id}>
                        <th scope="row">{s.name}</th>
                        {view.lessons.map((l) => { const r = s.results[l.id]; return <td key={l.id}>{r ? <>{scoreFa(r)}{r.tries > 1 && <small> ({fa(r.tries)} بار)</small>}</> : '—'}</td> })}
                        <td>{avg == null ? '—' : `${fa(avg)}٪`}</td>
                        <td className="kl-noprint"><button type="button" className="kl-x" aria-label={`برداشتن ${s.name} از کلاس`} disabled={busy} onClick={() => { if (window.confirm(`«${s.name}» و نمره‌هایش از کلاس برداشته شود؟`)) void call(async () => removeClassStudent({ data: { code, key: teacherKey, student: s.id }, headers: await csrfHeaders() }), () => step('my-class', 'remove-student')) }}>×</button></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        <p className="kl-note">نمرهٔ هر خانه، بار اول دانش‌آموز است. جدول هر بیست ثانیه تازه می‌شود.</p>
        {table.length > 0 && (
          <div className="kl-row kl-noprint">
            <button type="button" className="kl-btn" onClick={() => { step('my-class', 'table-print', { students: table.length }); window.print() }}>چاپ جدول</button>
            <button type="button" className="kl-btn" onClick={csv}>فایل برای صفحه‌گسترده (CSV)</button>
          </div>
        )}
      </section>

      <section className="kl-box kl-noprint">
        <h2 className="kl-h">کلید و تنظیم کلاس</h2>
        <p className="kl-note">کلید معلم در همین مرورگر نگه داشته شده. برای باز کردن میز معلم در دستگاه دیگر، «پیوند معلم» را برای خودت نگه دار. <b>این پیوند را به دانش‌آموز نده</b>: هر که آن را داشته باشد معلم کلاس است.</p>
        <div className="kl-row">
          <button type="button" className="kl-btn" onClick={() => void copy('teacher')} aria-live="polite">{copied === 'teacher' ? 'رونوشت شد ✓' : 'رونوشت پیوند معلم'}</button>
          <button type="button" className="kl-btn" onClick={() => setEditing((v) => !v)} aria-expanded={editing}>تغییر نام</button>
          <button type="button" className="kl-btn is-danger" onClick={() => void dropClass()}>پاک کردن کلاس</button>
        </div>
        {editing && (
          <form className="kl-form" noValidate onSubmit={(e) => { e.preventDefault(); const clean = classTitle(title); if (!clean) { setError(errorText('invalid_input')); return } void call(async () => renameClass({ data: { code, key: teacherKey, title: clean, teacher: studentName(teacher) ?? undefined }, headers: await csrfHeaders() }), () => { remember((m) => { if (m.teach[code]) m.teach[code].title = clean }); setEditing(false); step('my-class', 'rename') }) }}>
            <label className="kl-field"><span>نام کلاس</span><input type="text" value={title} maxLength={CLASS_TITLE_MAX} onChange={(e) => setTitle(e.target.value)} /></label>
            <label className="kl-field"><span>نام معلم <small>(اختیاری)</small></span><input type="text" value={teacher} maxLength={NAME_MAX} onChange={(e) => setTeacher(e.target.value)} /></label>
            <button type="submit" className="kl-btn is-primary" disabled={busy}>ذخیره</button>
          </form>
        )}
      </section>
    </>
  )
}

/* ------------------------------ /class/<code> ------------------------------ */

export function ClassRoom({ code }: { code: string }) {
  const [view, setView] = useState<ClassView | null>(null)
  const [key, setKey] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [gone, setGone] = useState(false)

  useEffect(() => {
    let live = true
    // a teacher's link carries the key after the #, which browsers never send to a server; keep it and clean the address
    const fromHash = /^#k=([A-Za-z0-9_-]+)$/.exec(window.location.hash)?.[1]
    let k: string | null = fromHash && CLASS_KEY.test(fromHash) ? fromHash : readMemory().teach[code]?.key ?? null
    if (fromHash) window.history.replaceState(null, '', window.location.pathname)
    void (async () => {
      try {
        let r = await getClass({ data: { code, player: playerKey(), key: k ?? undefined } })
        if (!r.ok && r.error === 'forbidden') {
          // the key this browser had is not this class's: forget it and come in as anyone else
          remember((m) => { delete m.teach[code] })
          k = null
          r = await getClass({ data: { code, player: playerKey() } })
        }
        if (!live) return
        if (!r.ok) { setError(errorText(r.error)); step('my-class', 'open', { view: 'missing' }); return }
        const data = r.data
        if (k) { const kk = k; remember((m) => { m.teach[code] = { key: kk, title: data.title } }) }
        else if (data.me) remember((m) => { m.sit[code] = { title: data.title } })
        setKey(k); setView(data)
        step('my-class', 'open', { view: k ? 'teacher' : data.me ? 'student' : 'guest', lessons: data.lessons.length, students: data.students })
      } catch { if (live) setError(errorText('server')) }
    })()
    return () => { live = false }
  }, [code])

  if (gone) return <div className="kl-root"><section className="kl-box kl-center"><h1 className="kl-h">کلاس پاک شد</h1><a className="kl-btn is-primary" href="/class">کلاس تازه</a></section></div>
  if (error) return <div className="kl-root"><section className="kl-box kl-center"><h1 className="kl-h">کلاس</h1><p className="kl-error" role="alert">{error}</p><a className="kl-btn is-primary" href="/class">صفحهٔ کلاس‌ها</a></section></div>
  if (!view) return <div className="kl-root"><p className="kl-wait" role="status">در حال باز کردن کلاس…</p></div>
  return (
    <div className="kl-root">
      <header className="kl-hero">
        <p className="kl-kicker kl-noprint">{key ? 'میز معلم' : 'کلاس تاریخ ایران'}</p>
        <h1>{view.title}</h1>
        <p className="kl-noprint">{view.teacher ? `با ${view.teacher} · ` : ''}{fa(view.lessons.length)} درس · {fa(view.students)} دانش‌آموز</p>
      </header>
      {key ? <Desk view={view} setView={setView} teacherKey={key} onGone={() => setGone(true)} /> : <Bench view={view} setView={setView} />}
    </div>
  )
}
