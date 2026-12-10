/* /following («دنبال‌شده‌ها»): the anniversaries of what this reader follows, soonest first, those just passed, the
 * followed entries with their related pages, and the calendar feed. The list lives in this browser (and in the
 * account when signed in), so the page reads it after hydration and asks the server for the public view of it. */
import { useEffect, useState } from 'react'
import { followParam, FOLLOW_KIND_LABEL, slugOf, type FollowKey } from '../../lib/following/keys'
import type { Followable, FollowedEntry, FollowingView, Occurrence } from '../../lib/following/types'
import { getFollowingView } from '../../server/followingApi'
import { AddToCalendar } from './AddToCalendar'
import { AnniversaryReminder } from './AnniversaryReminder'
import { FollowButton } from './FollowButton'
import { daysInCalendar, daysLabel, nthLabel } from './labels'
import { useFollows } from './useFollows'
import './following.css'

type Load = { state: 'loading' } | { state: 'failed' } | { state: 'ready'; view: FollowingView }

function useFollowingView(keys: FollowKey[], ready: boolean): [Load, () => void] {
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const param = followParam(keys)
  useEffect(() => {
    if (!ready) return
    let live = true
    setLoad((l) => (l.state === 'ready' ? l : { state: 'loading' }))
    getFollowingView({ data: { f: param } })
      .then((view) => { if (live) setLoad({ state: 'ready', view }) })
      .catch(() => { if (live) setLoad({ state: 'failed' }) })
    return () => { live = false }
  }, [param, ready, attempt])
  return [load, () => setAttempt((n) => n + 1)]
}

export function FollowingPage() {
  const keys = useFollows()
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => setHydrated(true), [])
  const [load, retry] = useFollowingView(keys, hydrated)
  return (
    <div className="fw-root">
      <div className="fw-sky" aria-hidden="true" />
      <header className="fw-hero">
        <p className="fw-kicker">سالگردهای آنچه دوست دارید</p>
        <h1>دنبال‌شده‌ها</h1>
        <p>فرمانروایان، دودمان‌ها، رویدادها، مکان‌ها و استان‌هایی که دنبال می‌کنید، با روزهای دقیقی که داده‌های منبع‌دار این سایت برایشان دارند: هر سال در همان روز، با تاریخی که منبع نوشته و با منبعش. بی‌نیاز از ثبت‌نام؛ با حساب، در همه‌جا.</p>
      </header>
      {load.state === 'loading' && <div className="fw-card" aria-busy="true"><ul className="fw-skeleton">{[0, 1, 2].map((i) => <li key={i} />)}</ul></div>}
      {load.state === 'failed' && (
        <div className="fw-card" role="status">
          <p className="fw-text">فهرست اکنون باز نشد.</p>
          <div className="fw-actions"><button type="button" className="fw-btn" onClick={retry}>دوباره امتحان کن</button></div>
        </div>
      )}
      {load.state === 'ready' && (load.view.followed.length ? <Followed view={load.view} /> : <Empty view={load.view} />)}
    </div>
  )
}

function Empty({ view }: { view: FollowingView }) {
  return (
    <div className="fw-stack" data-testid="following-empty">
      <section className="fw-card">
        <h2 className="fw-h2">هنوز چیزی را دنبال نمی‌کنید</h2>
        <p className="fw-text">روی صفحهٔ هر فرمانروا، دودمان، رویداد، مکان یا استان دکمهٔ «دنبال کردن» را بزنید تا سالگردهایش این‌جا بیاید. چند پیشنهاد، از آن‌ها که بیشترین روز دقیق را در داده‌های سایت دارند:</p>
      </section>
      <Suggestions items={view.suggestions} />
      <AddToCalendar keys={[]} testId="calendar-all" title="سالگردهای تاریخ ایران در تقویم شما"
        lead="همهٔ روزهای دقیق و منبع‌داری که داده‌های سایت دارند، هر سال در همان روز. تقویم خودش به‌روز می‌ماند." />
    </div>
  )
}

function Followed({ view }: { view: FollowingView }) {
  const names = new Map(view.followed.map((f) => [f.key, f.name]))
  const keys = view.followed.map((f) => f.key)
  return (
    <div className="fw-stack" data-testid="following-list">
      <p className="fw-today">امروز: {view.today.weekday} {view.today.jalali} · {view.today.gregorian}</p>
      <section className="fw-card" aria-labelledby="fw-up">
        <h2 id="fw-up" className="fw-h2">سالگردهای پیش رو</h2>
        {view.upcoming.length
          ? <ol className="fw-days" data-testid="following-upcoming">{view.upcoming.map((o) => <Day key={o.id} o={o} names={names} />)}</ol>
          : <p className="fw-text">آنچه دنبال می‌کنید هنوز روز دقیقی در داده‌های سایت ندارد. صفحه‌های مرتبطشان پایین‌تر است.</p>}
      </section>
      {view.recent.length > 0 && (
        <section className="fw-card" aria-labelledby="fw-recent">
          <h2 id="fw-recent" className="fw-h2">به‌تازگی گذشت</h2>
          <ol className="fw-days is-past" data-testid="following-recent">{view.recent.map((o) => <Day key={o.id} o={o} names={names} />)}</ol>
        </section>
      )}
      <AddToCalendar keys={keys} testId="calendar-followed" title="این سالگردها در تقویم شما"
        lead="تقویمتان این فهرست را دنبال می‌کند و هر روز به‌روز می‌شود. اگر بعداً چیزی را دنبال کنید یا کنار بگذارید، دوباره از همین‌جا بیفزایید." />
      <AnniversaryReminder />
      <section aria-labelledby="fw-mine">
        <h2 id="fw-mine" className="fw-h2 fw-h2-out">آنچه دنبال می‌کنید</h2>
        <ul className="fw-grid">{view.followed.map((f) => <Entry key={f.key} f={f} />)}</ul>
      </section>
      {view.suggestions.length > 0 && <Suggestions items={view.suggestions} />}
      <AddToCalendar keys={[]} testId="calendar-all" title="همهٔ سالگردهای تاریخ ایران"
        lead="یا همهٔ روزهای دقیق و منبع‌دار سایت را یک‌جا به تقویمتان بیفزایید." />
    </div>
  )
}

function Day({ o, names }: { o: Occurrence; names: Map<FollowKey, string> }) {
  const src = o.sources[0]
  return (
    <li className={`fw-day ${o.days === 0 ? 'is-today' : ''}`}>
      <div className="fw-day-when">
        <span className="fw-day-count">{daysLabel(o.days)}</span>
        <span className="fw-day-date">{o.label.jalali}</span>
        <span className="fw-day-g">{o.label.gregorian}</span>
      </div>
      <div className="fw-day-body">
        <p className="fw-day-title"><a href={o.href}>{o.title}</a></p>
        <p className="fw-day-meta">
          {o.nth && <span className="fw-chip">{nthLabel(o.nth)}</span>}
          <span>تاریخ در منبع: {o.when}</span>
        </p>
        <p className="fw-day-meta">
          <span>از «{o.page}»</span>
          {src && (src.url ? <a className="fw-src" href={src.url} target="_blank" rel="noopener noreferrer">منبع: {src.title}</a> : <span className="fw-src">منبع: {src.title}</span>)}
        </p>
        <p className="fw-day-via">{o.via.map((k) => <span key={k} className="fw-chip is-via">{names.get(k)}</span>)}</p>
      </div>
    </li>
  )
}

function Entry({ f }: { f: FollowedEntry }) {
  return (
    <li className="fw-card fw-entry">
      <p className="fw-kind">{FOLLOW_KIND_LABEL[f.kind]}</p>
      <h3 className="fw-h3"><a href={f.path}>{f.name}</a></h3>
      {f.note && <p className="fw-note">{f.note}</p>}
      <p className="fw-note">{daysInCalendar(f.anniversaries)}</p>
      {f.related.length > 0 && (
        <ul className="fw-related" aria-label={`صفحه‌های مرتبط با ${f.name}`}>
          {f.related.map((r) => <li key={r.path}><a href={r.path}>{r.title}</a></li>)}
        </ul>
      )}
      <FollowButton kind={f.kind} slug={slugOf(f.key)} name={f.name} />
    </li>
  )
}

function Suggestions({ items }: { items: Followable[] }) {
  if (!items.length) return null
  return (
    <section aria-labelledby="fw-suggest" data-testid="following-suggestions">
      <h2 id="fw-suggest" className="fw-h2 fw-h2-out">پیشنهاد برای دنبال کردن</h2>
      <ul className="fw-grid">
        {items.map((f) => (
          <li key={f.key} className="fw-card fw-entry">
            <p className="fw-kind">{FOLLOW_KIND_LABEL[f.kind]}</p>
            <h3 className="fw-h3"><a href={f.path}>{f.name}</a></h3>
            {f.note && <p className="fw-note">{f.note}</p>}
            <p className="fw-note">{daysInCalendar(f.anniversaries)}</p>
            <FollowButton kind={f.kind} slug={slugOf(f.key)} name={f.name} />
          </li>
        ))}
      </ul>
    </section>
  )
}
