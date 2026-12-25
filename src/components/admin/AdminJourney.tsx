/* The admin's reports from «مسیر خواننده»: the overview, every page with how it holds or loses readers, one page's
 * comings and goings, the visits, one visit step by step, and one reader's whole file. Read-only, behind the gate. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { NET_LABEL, NET_WHY, type EventWire, type Net, type VisitFactsWire } from '../../lib/audience'
import type { AdminOverview as Overview, AdminPage, AdminPages as Pages, AdminReader as Reader, AdminVisit, CountRow, PageRow, StepWire, Totals, VisitRow } from '../../lib/journeyTypes'
import { adminOverview, adminPage, adminPages, adminReader, adminReaderSteps, adminVisit, adminVisits } from '../../server/journeyApi'
import { read } from '../agora/api'
import { dur, durShort, Heatmap, More, RankRing, StandingLines, useInfinite } from '../account/bits'
import { StepList } from '../account/PanelJourney'
import { num, timeAgo } from '../comments/strings'
import '../account/panel.css'
import './adminJourney.css'

export const n = (x: number) => num(x, 'fa')
const PERIODS: [number, string][] = [[1, 'امروز و دیروز'], [7, '۷ روز'], [30, '۳۰ روز'], [90, '۹۰ روز'], [365, 'یک سال']]
export const DEVICE: Record<string, string> = { mobile: 'گوشی', tablet: 'تبلت', desktop: 'رایانه' }
export const faTime = (ts: number) => new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(ts)
const faDay = (day: string, long?: boolean) => new Intl.DateTimeFormat('fa-IR', long ? { dateStyle: 'full', timeZone: 'UTC' } : { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`))
const tehranDay = (ms: number) => new Date(ms + 12_600_000).toISOString().slice(0, 10)

export function Period({ days, onChange }: { days: number; onChange: (d: number) => void }) {
  return (
    <div className="ih-p-seg" role="group" aria-label="بازهٔ زمانی">
      {PERIODS.map(([d, l]) => <button key={d} type="button" aria-pressed={days === d} onClick={() => onChange(d)}>{l}</button>)}
    </div>
  )
}

export function useReport<T>(load: () => Promise<T | null>, key: string) {
  const [data, setData] = useState<T | null | undefined>(undefined)
  const fn = useRef(load)
  fn.current = load
  useEffect(() => { let live = true; setData(undefined); void fn.current().then((d) => { if (live) setData(d) }); return () => { live = false } }, [key])
  return data
}
export const Waiting = () => <div className="ih-p-skeleton ih-aj-wait" aria-busy="true" />
export const Failed = () => <p className="ih-c-error" role="alert">گزارش نیامد. صفحه را دوباره باز کنید.</p>

/* ---------- pieces ---------- */

export function Kpi({ label, value, was, text, lowerIsBetter, hint }: { label: string; value: number; was?: number; text?: string; lowerIsBetter?: boolean; hint?: string }) {
  const delta = was != null && was > 0 ? Math.round(((value - was) / was) * 100) : null
  const good = delta == null || delta === 0 ? null : (delta > 0) !== !!lowerIsBetter
  return (
    <li className="ih-aj-kpi" title={hint}>
      <span className="ih-aj-kpi-label">{label}</span>
      <b className="ih-aj-kpi-value">{text ?? n(value)}</b>
      {delta != null && delta !== 0
        ? <span className="ih-aj-delta" data-good={good ? '' : undefined} data-bad={good === false ? '' : undefined}><i aria-hidden="true">{delta > 0 ? '▲' : '▼'}</i> {n(Math.abs(delta))}٪ <small>نسبت به دورهٔ پیش</small></span>
        : was != null ? <span className="ih-aj-delta"><small>{was === 0 && value > 0 ? 'دورهٔ پیش: هیچ' : 'بدون تغییر'}</small></span> : null}
    </li>
  )
}

type DayRow = { day: string; views: number; visits: number; readers: number }
/** Views and visits per day on one axis. Hover or focus a day for its numbers; the table below says the same. */
function DailyChart({ daily, days }: { daily: DayRow[]; days: number }) {
  const [at, setAt] = useState<number | null>(null)
  const rows = useMemo(() => {
    const by = new Map(daily.map((d) => [d.day, d]))
    const span = Math.min(days + 1, 366)
    const end = Date.parse(`${tehranDay(Date.now())}T00:00:00Z`)
    return Array.from({ length: span }, (_, i) => { const day = new Date(end - (span - 1 - i) * 86_400_000).toISOString().slice(0, 10); return by.get(day) ?? { day, views: 0, visits: 0, readers: 0 } })
  }, [daily, days])
  const W = 720, H = 220, L = 40, R = 12, T = 12, B = 26
  const max = Math.max(4, ...rows.map((r) => r.views))
  const top = Math.ceil(max / 4) * 4
  const x = (i: number) => L + (rows.length === 1 ? (W - L - R) / 2 : (i / (rows.length - 1)) * (W - L - R))
  const y = (v: number) => T + (1 - v / top) * (H - T - B)
  const line = (k: 'views' | 'visits') => rows.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(r[k]).toFixed(1)}`).join('')
  const dots = rows.length <= 31
  const ticks = [0, top / 4, top / 2, (top * 3) / 4, top]
  const labelEvery = Math.max(1, Math.ceil(rows.length / 7))
  const cur = at != null ? rows[at] : null
  return (
    <figure className="ih-aj-chart">
      <figcaption>
        <span className="ih-aj-legend"><i data-s="views" />بازدید صفحه</span>
        <span className="ih-aj-legend"><i data-s="visits" />بازدید (نشست)</span>
      </figcaption>
      <div className="ih-aj-plot" onMouseLeave={() => setAt(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`بازدید صفحه و نشست در ${n(rows.length)} روز`} preserveAspectRatio="none"
          onMouseMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); const px = ((e.clientX - b.left) / b.width) * W; setAt(Math.max(0, Math.min(rows.length - 1, Math.round(((px - L) / (W - L - R)) * (rows.length - 1))))) }}>
          {ticks.map((t) => <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="ih-aj-grid" /><text x={L - 6} y={y(t) + 4} className="ih-aj-tick" textAnchor="end">{n(t)}</text></g>)}
          {rows.map((r, i) => (i % labelEvery === 0 || i === rows.length - 1) && <text key={r.day} x={x(i)} y={H - 6} className="ih-aj-tick" textAnchor="middle">{faDay(r.day)}</text>)}
          <path d={`${line('views')}L${x(rows.length - 1)},${y(0)}L${x(0)},${y(0)}Z`} className="ih-aj-area" />
          <path d={line('views')} className="ih-aj-line" data-s="views" />
          <path d={line('visits')} className="ih-aj-line" data-s="visits" />
          {dots && rows.map((r, i) => <g key={r.day}><circle cx={x(i)} cy={y(r.views)} r="4" className="ih-aj-dot" data-s="views" /><circle cx={x(i)} cy={y(r.visits)} r="4" className="ih-aj-dot" data-s="visits" /></g>)}
          {cur && at != null && <line x1={x(at)} x2={x(at)} y1={T} y2={H - B} className="ih-aj-cross" />}
        </svg>
        {cur && at != null && (
          <div className="ih-aj-tip" style={{ left: `${Math.min(74, Math.max(0, (x(at) / W) * 100 - 13))}%` }} dir="rtl" role="status">
            <b>{faDay(cur.day, true)}</b>
            <span><i data-s="views" />بازدید صفحه <b>{n(cur.views)}</b></span>
            <span><i data-s="visits" />نشست <b>{n(cur.visits)}</b></span>
            <span>خوانندهٔ عضو <b>{n(cur.readers)}</b></span>
          </div>
        )}
      </div>
      <details className="ih-aj-table-view">
        <summary>دیدن به شکل جدول</summary>
        <div className="ih-admin-table-wrap"><table className="ih-admin-table">
          <thead><tr><th scope="col">روز</th><th scope="col">بازدید صفحه</th><th scope="col">نشست</th><th scope="col">خوانندهٔ عضو</th></tr></thead>
          <tbody>{[...rows].reverse().map((r) => <tr key={r.day}><th scope="row">{faDay(r.day, true)}</th><td>{n(r.views)}</td><td>{n(r.visits)}</td><td>{n(r.readers)}</td></tr>)}</tbody>
        </table></div>
      </details>
    </figure>
  )
}

/** 24 thin bars: at which hour of the Tehran day pages are opened. */
function Hours({ hours }: { hours: number[] }) {
  const max = Math.max(1, ...hours)
  return (
    <ol className="ih-aj-hours" aria-label="بازدید در ساعت‌های شبانه‌روز (به وقت تهران)">
      {hours.map((v, h) => <li key={h} title={`ساعت ${n(h)}: ${n(v)} بازدید`} tabIndex={0}><i style={{ blockSize: `${Math.max(v ? 4 : 0, (v / max) * 100)}%` }} /><span>{h % 3 === 0 ? n(h) : ''}</span><b className="sr-only">ساعت {n(h)}: {n(v)} بازدید</b></li>)}
    </ol>
  )
}

function Shares({ rows, empty, link }: { rows: CountRow[]; empty: string; link?: boolean }) {
  if (!rows.length) return <p className="ih-c-muted ih-c-small">{empty}</p>
  const max = Math.max(...rows.map((r) => r.count))
  return (
    <ol className="ih-aj-shares">
      {rows.map((r, i) => (
        <li key={`${r.label}-${i}`}>
          <span className="ih-aj-share-label">{link && r.path ? <Link to="/admin/pages" search={{ path: r.path }}>{r.label}</Link> : <bdi>{r.label}</bdi>}</span>
          <span className="ih-aj-share-num">{n(r.count)} <small>{n(r.share)}٪</small></span>
          <span className="ih-aj-share-bar"><i style={{ inlineSize: `${(r.count / max) * 100}%` }} /></span>
        </li>
      ))}
    </ol>
  )
}

function PageName({ p }: { p: { path: string; title: string } }) {
  return <span className="ih-aj-page"><Link to="/admin/pages" search={{ path: p.path }}>{p.title}</Link><a href={p.path} dir="ltr" className="ih-aj-path" target="_blank" rel="noreferrer">{p.path}</a></span>
}

function PageTable({ rows, caption, cols = 'full' }: { rows: PageRow[]; caption: string; cols?: 'full' | 'exit' | 'entry' | 'top' }) {
  if (!rows.length) return <p className="ih-c-muted ih-c-small">هنوز داده‌ای نیست.</p>
  const show = (c: string) => cols === 'full' || (cols === 'top' && ['views', 'time', 'scroll'].includes(c)) || (cols === 'exit' && ['views', 'exits', 'rate'].includes(c)) || (cols === 'entry' && ['entries', 'time'].includes(c))
  return (
    <div className="ih-admin-table-wrap"><table className="ih-admin-table ih-aj-table">
      <caption className="sr-only">{caption}</caption>
      <thead><tr><th scope="col">صفحه</th>
        {show('views') && <th scope="col">بازدید</th>}{show('visits') && cols === 'full' && <th scope="col">نشست</th>}{show('readers') && cols === 'full' && <th scope="col">عضو</th>}
        {show('time') && <th scope="col">میانگین ماندن</th>}{show('scroll') && <th scope="col">تا کجای صفحه</th>}
        {show('entries') && <th scope="col">آغاز از اینجا</th>}{show('exits') && <th scope="col">پایان در اینجا</th>}{show('rate') && <th scope="col">نرخ خروج</th>}
      </tr></thead>
      <tbody>
        {rows.map((p) => (
          <tr key={p.path}><th scope="row"><PageName p={p} /></th>
            {show('views') && <td>{n(p.views)}</td>}{show('visits') && cols === 'full' && <td>{n(p.visits)}</td>}{show('readers') && cols === 'full' && <td>{n(p.readers)}</td>}
            {show('time') && <td>{durShort(p.avgMs)}</td>}{show('scroll') && <td><Meter v={p.avgScroll} /></td>}
            {show('entries') && <td>{n(p.entries)}</td>}{show('exits') && <td>{n(p.exits)}</td>}{show('rate') && <td><Meter v={p.exitRate} warn /></td>}
          </tr>
        ))}
      </tbody>
    </table></div>
  )
}
/** a number with a thin bar; the number is the label, so the bar never carries meaning alone */
const Meter = ({ v, warn }: { v: number; warn?: boolean }) => <span className="ih-aj-meter" data-warn={warn && v >= 60 ? '' : undefined}>{n(Math.round(v))}٪<i><b style={{ inlineSize: `${Math.min(100, v)}%` }} /></i></span>

let regionNames: Intl.DisplayNames | null | undefined
/** «آلمان» for DE; the code itself when the browser has no name for it */
export function countryName(code: string | null | undefined): string {
  if (!code) return ''
  if (code === 'T1') return 'شبکهٔ تور'
  if (regionNames === undefined) { try { regionNames = new Intl.DisplayNames(['fa'], { type: 'region' }) } catch { regionNames = null } }
  try { return regionNames?.of(code) ?? code } catch { return code }
}
/** the guess about the connection: always words, the colour only repeats them */
export function NetBadge({ net }: { net: Net }) {
  return <span className="ih-aj-net" data-net={net} title={NET_WHY[net]}>{NET_LABEL[net]}</span>
}
export function Place({ f }: { f: VisitFactsWire | null }) {
  if (!f) return <span className="ih-c-muted">—</span>
  const where = [f.city, countryName(f.country)].filter(Boolean).join('، ')
  return <span className="ih-aj-place"><bdi>{where || 'نامشخص'}</bdi><NetBadge net={f.net} /></span>
}
export function Machine({ f, device }: { f: VisitFactsWire | null; device: string }) {
  const sys = f ? [f.os && `${f.os}${f.osVersion ? ` ${f.osVersion}` : ''}`, f.browser && `${f.browser}${f.browserVersion ? ` ${f.browserVersion}` : ''}`].filter(Boolean).join(' · ') : ''
  return <span className="ih-aj-place"><span>{DEVICE[device] ?? device}</span>{sys && <bdi dir="ltr" className="ih-aj-sys">{sys}</bdi>}</span>
}
export function Ip({ f }: { f: VisitFactsWire | null }) {
  return f?.ip ? <Link to="/admin/audience" search={{ ip: f.ip }} className="ih-aj-ip" dir="ltr" title="همهٔ بازدیدها از این نشانی">{f.ip}</Link> : <span className="ih-c-muted">—</span>
}

/** steps inside features, oldest or newest first as given */
export function EventTable({ rows, withVisit }: { rows: EventWire[]; withVisit?: boolean }) {
  if (!rows.length) return <p className="ih-c-muted ih-c-small">قدمی ثبت نشده.</p>
  return (
    <div className="ih-admin-table-wrap"><table className="ih-admin-table ih-aj-table">
      <caption className="sr-only">قدم‌ها در فیچرها</caption>
      <thead><tr><th scope="col">کی</th><th scope="col">فیچر</th><th scope="col">قدم</th><th scope="col">جزئیات</th>{withVisit && <><th scope="col">چه کسی</th><th scope="col">کجا</th><th scope="col">دستگاه</th><th scope="col">نشانی اینترنتی</th></>}</tr></thead>
      <tbody>
        {rows.map((e) => (
          <tr key={e.id}>
            <th scope="row">{withVisit && e.visit ? <Link to="/admin/visits" search={{ id: e.visit }} className="ih-c-link" title={faTime(e.at)}>{timeAgo(e.at, 'fa')}</Link> : <span title={faTime(e.at)}>{timeAgo(e.at, 'fa')}</span>}</th>
            <td><Link to="/admin/features" search={{ f: e.feature }} className="ih-c-link" dir="ltr">{e.feature}</Link></td>
            <td><bdi dir="ltr" className="ih-aj-step">{e.step}</bdi></td>
            <td>{e.detail ? <bdi dir="ltr" className="ih-aj-sys">{e.detail}</bdi> : <span className="ih-c-muted">—</span>}</td>
            {withVisit && <>
              <td>{e.reader ? <Link to="/admin/reader" search={{ id: e.reader.id }} className="ih-c-link">{e.reader.name}</Link> : <span className="ih-c-muted">مهمان</span>}</td>
              <td><Place f={e.facts} /></td><td>{e.facts ? <Machine f={e.facts} device="" /> : <span className="ih-c-muted">—</span>}</td><td><Ip f={e.facts} /></td>
            </>}
          </tr>
        ))}
      </tbody>
    </table></div>
  )
}

function Who({ v }: { v: VisitRow }) {
  return v.reader ? <Link to="/admin/reader" search={{ id: v.reader.id }} className="ih-c-link">{v.reader.name}</Link> : <span className="ih-c-muted">مهمان</span>
}
export function VisitTable({ rows }: { rows: VisitRow[] }) {
  if (!rows.length) return <p className="ih-c-muted ih-c-small">هنوز بازدیدی ثبت نشده.</p>
  return (
    <div className="ih-admin-table-wrap"><table className="ih-admin-table ih-aj-table">
      <caption className="sr-only">بازدیدها</caption>
      <thead><tr><th scope="col">کی</th><th scope="col">چه کسی</th><th scope="col">کجا</th><th scope="col">دستگاه</th><th scope="col">نشانی اینترنتی</th><th scope="col">صفحهٔ ورود</th><th scope="col">کجا تمام شد</th><th scope="col">صفحه</th><th scope="col">زمان</th><th scope="col">از</th></tr></thead>
      <tbody>
        {rows.map((v) => (
          <tr key={v.id}>
            <th scope="row"><Link to="/admin/visits" search={{ id: v.id }} className="ih-c-link" title={faTime(v.startedAt)}>{timeAgo(v.startedAt, 'fa')}</Link></th>
            <td><Who v={v} /></td><td><Place f={v.facts} /></td><td><Machine f={v.facts} device={v.device} /></td><td><Ip f={v.facts} /></td>
            <td><span className="ih-aj-page"><bdi>{v.entryTitle}</bdi><bdi dir="ltr" className="ih-aj-path">{v.entry}</bdi></span></td><td><bdi>{v.exitTitle}</bdi></td>
            <td>{n(v.pages)}</td><td>{durShort(v.ms)}</td><td>{v.facts?.campaign ? <bdi dir="ltr" title="کمپین">{v.facts.source ?? ''} / {v.facts.campaign}</bdi> : v.refHost ?? v.facts?.source ? <bdi dir="ltr">{v.refHost ?? v.facts?.source}</bdi> : <span className="ih-c-muted">مستقیم</span>}</td>
          </tr>
        ))}
      </tbody>
    </table></div>
  )
}

/* ---------- /admin : the overview ---------- */

export function AdminOverview() {
  const [days, setDays] = useState(7)
  const o = useReport<Overview>(async () => { const r = await read(adminOverview, { days }); return r.ok ? r.overview : null }, String(days))
  const perVisit = (t: Totals) => (t.visits ? t.views / t.visits : 0)
  const bounce = (t: Totals) => (t.visits ? (t.bounces / t.visits) * 100 : 0)
  const avg = (t: Totals) => (t.views ? t.ms / t.views : 0)
  return (
    <div className="ih-aj" data-testid="admin-overview">
      <div className="ih-aj-head"><h1 className="ih-admin-title">نمای کلی</h1><Period days={days} onChange={setDays} /></div>
      {o === undefined ? <Waiting /> : o === null ? <Failed /> : (
        <>
          {(o.queue.comments > 0 || o.queue.contributions > 0 || o.queue.reports > 0) && (
            <ul className="ih-aj-queue" aria-label="کارهای در انتظار">
              {o.queue.comments > 0 && <li><Link to="/admin/comments">{n(o.queue.comments)} نظر در انتظار بررسی</Link></li>}
              {o.queue.contributions > 0 && <li><Link to="/admin/contributions">{n(o.queue.contributions)} پیشنهاد اصلاح</Link></li>}
              {o.queue.reports > 0 && <li><a href="/anjoman/mod">{n(o.queue.reports)} گزارش در انجمن</a></li>}
            </ul>
          )}
          <ul className="ih-aj-kpis" aria-label="شمارهای این دوره">
            <Kpi label="بازدید صفحه" value={o.now.views} was={o.before.views} />
            <Kpi label="نشست" value={o.now.visits} was={o.before.visits} hint="هر بار آمدن به سایت، تا سی دقیقه بی‌حرکتی" />
            <Kpi label="خوانندهٔ عضو" value={o.now.readers} was={o.before.readers} />
            <Kpi label="صفحه در هر نشست" value={perVisit(o.now)} was={perVisit(o.before)} text={perVisit(o.now).toLocaleString('fa-IR', { maximumFractionDigits: 1 })} />
            <Kpi label="میانگین ماندن در صفحه" value={avg(o.now)} was={avg(o.before)} text={durShort(avg(o.now))} />
            <Kpi label="نشست تک‌صفحه‌ای" value={bounce(o.now)} was={bounce(o.before)} text={`${n(Math.round(bounce(o.now)))}٪`} lowerIsBetter hint="آمدند، یک صفحه دیدند و رفتند" />
          </ul>
          <section className="ih-admin-panel"><h2 className="ih-admin-h2">روز به روز</h2><DailyChart daily={o.daily} days={o.days} /></section>
          <div className="ih-aj-grid2">
            <section className="ih-admin-panel"><h2 className="ih-admin-h2">پربازدیدترین صفحه‌ها</h2><PageTable rows={o.top} caption="پربازدیدترین صفحه‌ها" cols="top" /><p className="ih-aj-more"><Link to="/admin/pages" className="ih-c-link">همهٔ صفحه‌ها ←</Link></p></section>
            <section className="ih-admin-panel"><h2 className="ih-admin-h2">پرگذرترین راه‌ها</h2>
              {o.flows.length ? <ol className="ih-aj-flows">{o.flows.map((f) => <li key={`${f.from}>${f.to}`}><Link to="/admin/pages" search={{ path: f.from }}>{f.fromTitle}</Link><i aria-hidden="true">←</i><Link to="/admin/pages" search={{ path: f.to }}>{f.toTitle}</Link><b>{n(f.count)}</b></li>)}</ol> : <p className="ih-c-muted ih-c-small">هنوز داده‌ای نیست.</p>}
            </section>
            <section className="ih-admin-panel"><h2 className="ih-admin-h2">صفحه‌هایی که خواننده را از دست می‌دهند</h2><p className="ih-c-small ih-c-muted">بیشترین نرخ خروج: بازدید در همین صفحه تمام شده.</p><PageTable rows={o.leaving} caption="صفحه‌هایی با بیشترین خروج" cols="exit" /></section>
            <section className="ih-admin-panel"><h2 className="ih-admin-h2">درگاه‌ها</h2><p className="ih-c-small ih-c-muted">صفحه‌هایی که بازدید از آن‌ها آغاز می‌شود.</p><PageTable rows={o.landing} caption="صفحه‌های آغاز بازدید" cols="entry" /></section>
            <section className="ih-admin-panel"><h2 className="ih-admin-h2">ساعت‌های شلوغ <small>(به وقت تهران)</small></h2><Hours hours={o.hours} /></section>
            <section className="ih-admin-panel"><h2 className="ih-admin-h2">دستگاه و سرچشمه</h2><Shares rows={o.devices} empty="هنوز داده‌ای نیست." /><h3 className="ih-aj-h3">از کدام سایت آمدند</h3><Shares rows={o.sources} empty="همه مستقیم آمده‌اند." /></section>
          </div>
          <div className="ih-aj-grid2">
            <section className="ih-admin-panel"><h2 className="ih-admin-h2">کاربران</h2>
              <ul className="ih-admin-stats"><li className="ih-admin-stat"><span className="ih-admin-stat-value">{n(o.people.total)}</span><span className="ih-admin-stat-label">همه</span></li><li className="ih-admin-stat"><span className="ih-admin-stat-value">{n(o.people.today)}</span><span className="ih-admin-stat-label">امروز</span></li><li className="ih-admin-stat"><span className="ih-admin-stat-value">{n(o.people.week)}</span><span className="ih-admin-stat-label">۷ روز</span></li><li className="ih-admin-stat"><span className="ih-admin-stat-value">{n(o.people.month)}</span><span className="ih-admin-stat-label">۳۰ روز</span></li></ul>
              <h3 className="ih-aj-h3">پرکارترین خوانندگان این دوره</h3>
              {o.active.length ? <ol className="ih-aj-active">{o.active.map((a) => <li key={a.id}><Link to="/admin/reader" search={{ id: a.id }}>{a.name}</Link><span>{n(a.views)} صفحه · {durShort(a.ms)} · {timeAgo(a.lastAt, 'fa')}</span></li>)}</ol> : <p className="ih-c-muted ih-c-small">در این دوره عضوی صفحه‌ای باز نکرده.</p>}
            </section>
            <section className="ih-admin-panel"><h2 className="ih-admin-h2">سنگینی پایگاه داده</h2>
              <ul className="ih-admin-stats ih-admin-stats-wide">
                <li className="ih-admin-stat"><span className="ih-admin-stat-value" dir="ltr">{o.weight.bytes ? `${(o.weight.bytes / 1_048_576).toLocaleString('fa-IR', { maximumFractionDigits: 1 })} MB` : '—'}</span><span className="ih-admin-stat-label">حجم فایل</span></li>
                <li className="ih-admin-stat"><span className="ih-admin-stat-value">{n(o.weight.pageViews)}</span><span className="ih-admin-stat-label">ردیف بازدید صفحه</span></li>
                <li className="ih-admin-stat"><span className="ih-admin-stat-value">{n(o.weight.visits)}</span><span className="ih-admin-stat-label">ردیف نشست</span></li>
                <li className="ih-admin-stat"><span className="ih-admin-stat-value">{n(o.weight.events)}</span><span className="ih-admin-stat-label">ردیف قدم</span></li>
              </ul>
              <p className="ih-c-small ih-c-muted">ردیف‌های مهمان‌ها پس از {n(o.weight.guestDays)} روز و ردیف‌های اعضا پس از {n(o.weight.keepDays)} روز خودکار پاک می‌شوند تا پایگاه داده سنگین نشود. پیش از پاک شدن، جمع هر روز و هر صفحه نگه داشته می‌شود، پس عددهای کل سایت و صفحه‌ها عوض نمی‌شود. کشور، دستگاه و مسیر مهمان‌ها فقط برای همان {n(o.weight.guestDays)} روز آخر دیده می‌شود.</p>
            </section>
            <section className="ih-admin-panel ih-aj-wide"><h2 className="ih-admin-h2">تازه‌ترین بازدیدها</h2><VisitTable rows={o.recent} /><p className="ih-aj-more"><Link to="/admin/visits" className="ih-c-link">همهٔ بازدیدها ←</Link></p></section>
          </div>
          <p className="ih-c-small ih-c-muted">این آمار از لاگ خود سایت است. کسانی که «ردیابی نکن» را روشن کرده‌اند یا آمار را نپذیرفته‌اند شمرده نمی‌شوند، پس شمارها از گوگل آنالیتیکس کمتر است. شهر، دستگاه و وی‌پی‌ان در برگهٔ <Link to="/admin/audience" className="ih-c-link">مخاطبان</Link> است.</p>
        </>
      )}
    </div>
  )
}

/* ---------- /admin/pages ---------- */

const SORTS: [string, string][] = [['views', 'بازدید'], ['time', 'ماندن'], ['exitRate', 'نرخ خروج'], ['exits', 'شمار خروج'], ['entries', 'آغاز بازدید']]

export function AdminPages({ path }: { path?: string }) {
  return path ? <PageReport path={path} /> : <PageList />
}

function PageList() {
  const [days, setDays] = useState(30)
  const [sort, setSort] = useState('views')
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [offset, setOffset] = useState(0)
  const d = useReport<Pages>(async () => { const r = await read(adminPages, { days, sort, search: search || undefined, offset }); return r.ok ? r.pages : null }, `${days}|${sort}|${search}|${offset}`)
  const reset = useCallback(() => setOffset(0), [])
  return (
    <div className="ih-aj" data-testid="admin-pages">
      <div className="ih-aj-head"><h1 className="ih-admin-title">صفحه‌ها</h1><Period days={days} onChange={(x) => { setDays(x); reset() }} /></div>
      <div className="ih-aj-tools">
        <form className="ih-admin-search" role="search" onSubmit={(e) => { e.preventDefault(); setSearch(q.trim()); reset() }}>
          <label className="ih-admin-search-field"><span className="ih-c-small ih-c-muted">جستجو در نشانی</span><input className="ih-c-input" type="search" dir="ltr" value={q} onChange={(e) => setQ(e.target.value)} placeholder="king/…" autoComplete="off" /></label>
          <button type="submit" className="ih-c-btn ih-c-btn-primary">جستجو</button>
        </form>
        <div className="ih-p-seg" role="group" aria-label="چینش">{SORTS.map(([k, l]) => <button key={k} type="button" aria-pressed={sort === k} onClick={() => { setSort(k); reset() }}>{l}</button>)}</div>
      </div>
      {d === undefined ? <Waiting /> : d === null ? <Failed /> : (
        <>
          <PageTable rows={d.items} caption="همهٔ صفحه‌ها" />
          <div className="ih-admin-pager">
            <p className="ih-c-small ih-c-muted">{d.total ? `نمایش ${n(d.offset + 1)} تا ${n(d.offset + d.items.length)} از ${n(d.total)} صفحه` : 'صفحه‌ای نیست'}</p>
            <div className="ih-admin-pager-btns">
              <button type="button" className="ih-c-btn" disabled={d.offset === 0} onClick={() => setOffset(Math.max(0, d.offset - d.limit))}>قبلی</button>
              <button type="button" className="ih-c-btn" disabled={d.offset + d.items.length >= d.total} onClick={() => setOffset(d.offset + d.limit)}>بعدی</button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function PageReport({ path }: { path: string }) {
  const [days, setDays] = useState(30)
  const d = useReport<AdminPage>(async () => { const r = await read(adminPage, { path, days }); return r.ok ? r.report : null }, `${path}|${days}`)
  const p = d?.page
  return (
    <div className="ih-aj" data-testid="admin-page">
      <p><Link to="/admin/pages" search={{}} className="ih-c-link">→ همهٔ صفحه‌ها</Link></p>
      <div className="ih-aj-head"><h1 className="ih-admin-title">{p?.title ?? 'گزارش صفحه'}<a href={path} dir="ltr" className="ih-aj-path" target="_blank" rel="noreferrer">{path}</a></h1><Period days={days} onChange={setDays} /></div>
      {d === undefined ? <Waiting /> : d === null ? <Failed /> : !p ? <p className="ih-c-muted">در این بازه کسی این صفحه را باز نکرده است.</p> : (
        <>
          <ul className="ih-aj-kpis">
            <Kpi label="بازدید" value={p.views} /><Kpi label="نشست" value={p.visits} /><Kpi label="خوانندهٔ عضو" value={p.readers} />
            <Kpi label="میانگین ماندن" value={p.avgMs} text={durShort(p.avgMs)} /><Kpi label="تا کجای صفحه" value={p.avgScroll} text={`${n(Math.round(p.avgScroll))}٪`} /><Kpi label="نرخ خروج" value={p.exitRate} text={`${n(p.exitRate)}٪`} />
          </ul>
          <section className="ih-admin-panel"><h2 className="ih-admin-h2">روز به روز</h2><DailyChart daily={d.daily} days={d.days} /></section>
          <div className="ih-aj-grid2">
            <section className="ih-admin-panel"><h2 className="ih-admin-h2">از کجا به اینجا آمدند</h2><Shares rows={d.from} empty="داده‌ای نیست." link /></section>
            <section className="ih-admin-panel"><h2 className="ih-admin-h2">از اینجا به کجا رفتند</h2><Shares rows={d.to} empty="داده‌ای نیست." link /></section>
          </div>
        </>
      )}
    </div>
  )
}

/* ---------- /admin/visits ---------- */

export function AdminVisits({ id }: { id?: string }) {
  return id ? <VisitReport id={id} /> : <VisitList />
}

function VisitList() {
  const [who, setWho] = useState('')
  const list = useInfinite<VisitRow, number>(async (before) => { const r = await read(adminVisits, { before, who: who || undefined }); return r.ok ? { items: r.items, next: r.next } : null }, who)
  return (
    <div className="ih-aj" data-testid="admin-visits">
      <div className="ih-aj-head"><h1 className="ih-admin-title">بازدیدها</h1>
        <div className="ih-p-seg" role="group" aria-label="چه کسانی">{([['', 'همه'], ['readers', 'اعضا'], ['guests', 'مهمان‌ها']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={who === k} onClick={() => setWho(k)}>{l}</button>)}</div>
      </div>
      {list.state === 'loading' ? <Waiting /> : list.state === 'error' && !list.items.length ? <Failed /> : <><VisitTable rows={list.items} /><More list={list} /></>}
    </div>
  )
}

function Road({ steps }: { steps: StepWire[] }) {
  return <StepList steps={steps} forward />
}

/** everything known about where one visit came from and on what machine */
function VisitFacts({ f }: { f: VisitFactsWire }) {
  const rows: [string, React.ReactNode][] = [
    ['اتصال', <><NetBadge net={f.net} /> <small className="ih-c-muted">{NET_WHY[f.net]}</small></>],
    ['نشانی اینترنتی', <Ip f={f} />],
    ['جای نشانی', <bdi>{[f.city, f.region, countryName(f.country)].filter(Boolean).join('، ') || 'نامشخص'}</bdi>],
    ['ساعت دستگاه', f.zone ? <bdi dir="ltr">{f.zone}</bdi> : '—'],
    ['سیستم‌عامل', <bdi dir="ltr">{[f.os, f.osVersion].filter(Boolean).join(' ') || '—'}</bdi>],
    ['مرورگر', <bdi dir="ltr">{[f.browser, f.browserVersion].filter(Boolean).join(' ') || '—'}</bdi>],
    ['صفحه‌نمایش', f.screen ? <bdi dir="ltr">{f.screen}</bdi> : '—'],
    ['زبان مرورگر', f.lang ? <bdi dir="ltr">{f.lang}</bdi> : '—'],
    ['سرچشمه', <bdi dir="ltr">{[f.source, f.medium, f.campaign].filter(Boolean).join(' / ') || 'مستقیم'}</bdi>],
  ]
  return (
    <section className="ih-admin-panel"><h2 className="ih-admin-h2">از کجا و با چه دستگاهی</h2>
      <dl className="ih-aj-facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="ih-c-small ih-c-muted">«اتصال» یک حدس است، نه یک واقعیت: از مقایسهٔ کشور نشانی اینترنتی با ساعت دستگاه به دست می‌آید.</p>
    </section>
  )
}

function VisitReport({ id }: { id: string }) {
  const d = useReport<AdminVisit>(async () => { const r = await read(adminVisit, { id }); return r.ok ? { visit: r.visit, steps: r.steps, events: r.events } : null }, id)
  const v = d?.visit
  return (
    <div className="ih-aj" data-testid="admin-visit">
      <p><Link to="/admin/visits" search={{}} className="ih-c-link">→ همهٔ بازدیدها</Link></p>
      <h1 className="ih-admin-title">یک بازدید، گام به گام</h1>
      {d === undefined ? <Waiting /> : d === null ? <Failed /> : !v ? <p className="ih-c-muted">این بازدید پیدا نشد.</p> : (
        <>
          <ul className="ih-aj-kpis">
            <Kpi label="صفحه" value={v.pages} /><Kpi label="زمان خواندن" value={v.ms} text={durShort(v.ms)} />
            <li className="ih-aj-kpi"><span className="ih-aj-kpi-label">چه کسی</span><b className="ih-aj-kpi-value ih-aj-kpi-text"><Who v={v} /></b><span className="ih-aj-delta"><small>{DEVICE[v.device] ?? v.device}{v.refHost ? ` · از ${v.refHost}` : ' · مستقیم'}</small></span></li>
            <li className="ih-aj-kpi"><span className="ih-aj-kpi-label">آغاز</span><b className="ih-aj-kpi-value ih-aj-kpi-text">{faTime(v.startedAt)}</b><span className="ih-aj-delta"><small>{timeAgo(v.startedAt, 'fa')}</small></span></li>
          </ul>
          {v.facts && <VisitFacts f={v.facts} />}
          <section className="ih-admin-panel"><h2 className="ih-admin-h2">مسیر</h2><Road steps={d.steps} /></section>
          <section className="ih-admin-panel"><h2 className="ih-admin-h2">قدم‌ها در فیچرها <small>(به ترتیب زمان)</small></h2><EventTable rows={d.events} /></section>
        </>
      )}
    </div>
  )
}

/* ---------- /admin/reader ---------- */

export function AdminReader({ id }: { id: number }) {
  const d = useReport<Reader>(async () => { const r = await read(adminReader, { id }); return r.ok ? r.reader : null }, String(id))
  return (
    <div className="ih-aj" data-testid="admin-reader">
      <p><Link to="/admin/users" className="ih-c-link">→ همهٔ کاربران</Link></p>
      {d === undefined ? <Waiting /> : d === null ? <Failed /> : <ReaderFile d={d} />}
    </div>
  )
}

function ReaderFile({ d }: { d: Reader }) {
  const u = d.user
  const steps = useInfinite<StepWire, number>(async (before) => { const r = await read(adminReaderSteps, { id: u.id, before }); return r.ok ? { items: r.steps, next: r.next } : null }, String(u.id))
  const s = d.standing
  return (
    <>
      <header className="ih-aj-reader">
        <RankRing level={s.rank.level} title={s.rank.title} progress={s.progress} points={s.points} size={116} />
        <div className="ih-aj-reader-main">
          <h1 className="ih-admin-title">{u.name}</h1>
          <p className="ih-aj-reader-meta"><bdi dir="ltr">{u.email}</bdi>{u.username && <> · <a href={`/u/${u.username}`} className="ih-c-link" dir="ltr">@{u.username}</a></>}</p>
          <p className="ih-admin-flags">
            {u.isAdmin && <span className="ih-c-badge ih-c-badge-admin">مدیر</span>}
            {u.verified ? <span className="ih-c-badge ih-c-badge-admin">ایمیل تأییدشده</span> : <span className="ih-c-badge ih-c-badge-pending">ایمیل تأییدنشده</span>}
            {u.blocked && <span className="ih-c-badge ih-admin-badge-rej">مسدود</span>}
            {!u.profilePublic && <span className="ih-c-badge ih-c-badge-pending">نمایهٔ خصوصی</span>}
            {u.journeyOff && <span className="ih-c-badge ih-c-badge-pending">ثبت مسیر خاموش</span>}
          </p>
          <p className="ih-c-small ih-c-muted">عضو از {faTime(u.createdAt)} · آخرین ورود {u.lastLoginAt ? timeAgo(u.lastLoginAt, 'fa') : '—'} · آخرین صفحه {d.totals.lastAt ? timeAgo(d.totals.lastAt, 'fa') : '—'}</p>
          {u.bio && <p className="ih-aj-bio" dir="auto">{u.bio}</p>}
        </div>
      </header>
      <ul className="ih-aj-kpis">
        <Kpi label="بازدید صفحه" value={d.totals.views} /><Kpi label="صفحهٔ جدا" value={d.totals.pages} /><Kpi label="نشست" value={d.totals.visits} />
        <Kpi label="زمان خواندن" value={d.totals.ms} text={durShort(d.totals.ms)} /><Kpi label="روز همراهی" value={d.totals.days} /><Kpi label="دنبال‌کننده" value={d.social.followers} />
        <Kpi label="نوشته در انجمن" value={d.social.posts} /><Kpi label="نظر" value={d.social.comments} /><Kpi label="محبوب" value={d.social.favorites} />
      </ul>
      {u.journeyOff && <p className="ih-j-note">این خواننده ثبت مسیر را خاموش کرده است؛ آنچه می‌بینید تا پیش از خاموش کردن است.</p>}
      <div className="ih-aj-grid2">
        <section className="ih-admin-panel"><h2 className="ih-admin-h2">روزهای همراهی</h2><Heatmap days={d.days} /></section>
        <section className="ih-admin-panel"><h2 className="ih-admin-h2">امتیازها</h2><StandingLines standing={s} /></section>
      </div>
      <section className="ih-admin-panel">
        <h2 className="ih-admin-h2">دیده و ندیده</h2>
        <div className="ih-aj-cover">
          {d.coverage.map((c) => (
            <details key={c.id} className="ih-aj-cover-item">
              <summary><b>{c.label}</b><span>{n(c.seen)} از {n(c.total)}</span><span className="ih-aj-share-bar"><i style={{ inlineSize: `${c.total ? (c.seen / c.total) * 100 : 0}%` }} /></span></summary>
              {c.missing.length ? <ul className="ih-aj-missing">{c.missing.map((m) => <li key={m.path}><a href={m.path} target="_blank" rel="noreferrer">{m.title}</a></li>)}{c.total - c.seen > c.missing.length && <li className="ih-c-muted">و {n(c.total - c.seen - c.missing.length)} صفحهٔ دیگر</li>}</ul> : <p className="ih-c-small ih-c-muted">همه را دیده است.</p>}
            </details>
          ))}
        </div>
      </section>
      <div className="ih-aj-grid2">
        <section className="ih-admin-panel"><h2 className="ih-admin-h2">صفحه‌هایی که بیشتر دیده</h2>
          {d.top.length ? <ol className="ih-aj-active">{d.top.map((p) => <li key={p.path}><Link to="/admin/pages" search={{ path: p.path }}>{p.title}</Link><span>{n(p.views)} بار · {durShort(p.ms)} · {n(p.days)} روز · تا {n(p.scroll)}٪</span></li>)}</ol> : <p className="ih-c-muted ih-c-small">هنوز چیزی ثبت نشده.</p>}
        </section>
        <section className="ih-admin-panel"><h2 className="ih-admin-h2">خوانده‌ها (پیشرفت)</h2>
          {d.reading.length ? <ol className="ih-aj-active">{d.reading.map((r) => <li key={r.path}><a href={r.path} target="_blank" rel="noreferrer">{r.done ? '✓ ' : ''}{r.title}</a><span>{n(Math.round(r.percent))}٪ · {timeAgo(r.updatedAt, 'fa')}</span></li>)}</ol> : <p className="ih-c-muted ih-c-small">هنوز چیزی نخوانده.</p>}
        </section>
      </div>
      <section className="ih-admin-panel"><h2 className="ih-admin-h2">بازدیدهای اخیر</h2><VisitTable rows={d.visits} /></section>
      <section className="ih-admin-panel"><h2 className="ih-admin-h2">قدم‌ها در فیچرها <small>(تازه‌ترین در بالا)</small></h2><EventTable rows={d.events} /></section>
      <section className="ih-admin-panel"><h2 className="ih-admin-h2">مسیر، گام به گام <small>(تازه‌ترین در بالا)</small></h2>
        {steps.state === 'loading' ? <Waiting /> : steps.items.length ? <><StepList steps={steps.items} /><More list={steps} /></> : <p className="ih-c-muted ih-c-small">گامی ثبت نشده.</p>}
      </section>
      <p className="ih-c-small ih-c-muted">زمان خواندن: {dur(d.totals.ms)} در مجموع. فقط زمانی شمرده می‌شود که صفحه جلوی چشم بوده و خواننده بی‌حرکت نمانده.</p>
    </>
  )
}
